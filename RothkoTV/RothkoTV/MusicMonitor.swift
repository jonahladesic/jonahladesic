import AVFoundation
import Combine

// Monitors whether external audio (music) is playing and produces
// a slow-moving "intensity" value (0–1) that the visual responds to.
//
// We use AVAudioSession's isOtherAudioPlaying to detect music,
// then use the microphone to measure amplitude and smooth it heavily
// so the visuals breathe with the music rather than twitching to the beat.

@MainActor
final class MusicMonitor: ObservableObject {

    // 0 = no music / silence, 1 = loud music
    // Moves very slowly — smoothed with an exponential moving average.
    @Published private(set) var intensity: Double = 0.0

    // Whether any external audio source is active
    @Published private(set) var isPlaying: Bool = false

    private var audioEngine: AVAudioEngine?
    private var mixerNode: AVAudioMixerNode?
    private var timer: Timer?

    // EMA smoothing coefficient: closer to 0 = smoother / slower response
    private let smoothing: Double = 0.04
    private var rawLevel: Double = 0.0

    func start() {
        setupAudioSession()
        startPollingPlaybackState()
    }

    func stop() {
        timer?.invalidate()
        timer = nil
        audioEngine?.stop()
        audioEngine = nil
    }

    // MARK: - Private

    private func setupAudioSession() {
        let session = AVAudioSession.sharedInstance()
        do {
            // .ambient allows us to listen without interrupting playback
            try session.setCategory(.playAndRecord,
                                    mode: .default,
                                    options: [.mixWithOthers, .allowBluetooth])
            try session.setActive(true)
            startMicrophoneTap()
        } catch {
            // If mic access is denied, we fall back to the isOtherAudioPlaying
            // flag alone and intensity stays binary (0 or a gentle constant).
        }
    }

    private func startMicrophoneTap() {
        let engine = AVAudioEngine()
        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)

        // We only need a very coarse amplitude reading — process every buffer
        input.installTap(onBus: 0, bufferSize: 4096, format: format) { [weak self] buffer, _ in
            guard let self else { return }
            let level = Self.rmsLevel(buffer: buffer)
            Task { @MainActor in
                self.rawLevel = level
            }
        }

        do {
            try engine.start()
            self.audioEngine = engine
        } catch {
            // Mic unavailable — that's fine
        }
    }

    private func startPollingPlaybackState() {
        // Poll at ~10 Hz; update isPlaying and smooth the intensity level
        timer = Timer.scheduledTimer(withTimeInterval: 0.1, repeats: true) { [weak self] _ in
            guard let self else { return }
            Task { @MainActor in
                self.tick()
            }
        }
    }

    private func tick() {
        let session = AVAudioSession.sharedInstance()
        let musicActive = session.isOtherAudioPlaying

        isPlaying = musicActive

        // Target intensity: if music is playing use the mic level (scaled up
        // since room levels are low), otherwise decay toward zero.
        let target: Double
        if musicActive {
            // rmsLevel is roughly 0–0.1 for normal music playback via speaker.
            // Scale so 0.05 RMS → intensity ≈ 0.7
            target = min(rawLevel * 14.0, 1.0)
        } else {
            target = 0.0
        }

        // Exponential moving average — very slow to move
        intensity += smoothing * (target - intensity)
    }

    // MARK: - RMS helper

    private static func rmsLevel(buffer: AVAudioPCMBuffer) -> Double {
        guard let channelData = buffer.floatChannelData else { return 0 }
        let channelCount = Int(buffer.format.channelCount)
        let frameCount = Int(buffer.frameLength)
        guard frameCount > 0, channelCount > 0 else { return 0 }

        var sum: Float = 0
        for ch in 0..<channelCount {
            let data = channelData[ch]
            for i in 0..<frameCount {
                let s = data[i]
                sum += s * s
            }
        }
        let rms = sqrt(sum / Float(frameCount * channelCount))
        return Double(rms)
    }
}
