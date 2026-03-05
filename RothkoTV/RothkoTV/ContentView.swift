import SwiftUI

struct ContentView: View {
    @StateObject private var viewModel = RothkoViewModel()
    @StateObject private var music = MusicMonitor()

    // Wall-clock time in seconds — drives breathing animation
    @State private var time: Double = 0
    // For computing delta time between frames
    @State private var lastDate: Date = Date()

    var body: some View {
        TimelineView(.animation) { context in
            RothkoView(
                fromPiece:      viewModel.fromPiece,
                toPiece:        viewModel.toPiece,
                crossfade:      viewModel.crossfade,
                musicIntensity: music.intensity,
                time:           time
            )
            .onChange(of: context.date) { _, newDate in
                let dt = newDate.timeIntervalSince(lastDate)
                lastDate = newDate
                time += dt
                viewModel.update(deltaTime: dt)
            }
        }
        .ignoresSafeArea()
        .onAppear {
            lastDate = Date()
            music.start()
        }
        .onDisappear {
            music.stop()
        }
        // Hide the cursor / focus ring on tvOS — this is a pure ambient display
        .focusable(false)
    }
}
