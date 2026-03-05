import SwiftUI

// MARK: - Animated state for a single band

struct AnimatedBand {
    var color: Color
    var centerY: Double      // 0–1, normalized canvas position
    var relativeHeight: Double
    var edgeSoftness: Double

    // Slow breathing offsets, updated each frame
    var breathOffset: Double = 0  // ± fraction of canvas height
}

// MARK: - RothkoView

struct RothkoView: View {
    // Current "from" and "to" pieces for cross-fading
    let fromPiece: RothkoPiece
    let toPiece: RothkoPiece

    // 0 = fully fromPiece, 1 = fully toPiece
    let crossfade: Double

    // 0–1 music intensity from MusicMonitor
    let musicIntensity: Double

    // Time drives the breathing animation
    let time: Double

    var body: some View {
        GeometryReader { geo in
            Canvas { ctx, size in
                drawRothko(ctx: ctx, size: size)
            }
        }
        .ignoresSafeArea()
    }

    // MARK: - Drawing

    private func drawRothko(ctx: GraphicsContext, size: CGSize) {
        // 1. Background: lerp between the two piece backgrounds
        let bg = fromPiece.background.lerp(to: toPiece.background, t: crossfade)
        ctx.fill(Path(CGRect(origin: .zero, size: size)), with: .color(bg))

        // 2. Interpolate band count — use the max, padding shorter list with clear bands
        let count = max(fromPiece.bands.count, toPiece.bands.count)

        for i in 0..<count {
            let from = bandOrPlaceholder(fromPiece.bands, index: i, bg: fromPiece.background)
            let to   = bandOrPlaceholder(toPiece.bands,   index: i, bg: toPiece.background)

            let color         = from.color.lerp(to: to.color, t: crossfade)
            let centerY       = lerp(from.centerY,       to.centerY,       t: crossfade)
            let relHeight     = lerp(from.relativeHeight, to.relativeHeight, t: crossfade)
            let edgeSoftness  = lerp(from.edgeSoftness,  to.edgeSoftness,  t: crossfade)

            // Breathing: each band oscillates at a slightly different frequency
            let freq = 0.04 + Double(i) * 0.013   // cycles/sec — very slow
            let musicBoost = musicIntensity * 0.012
            let breathAmp = 0.008 + musicBoost     // amplitude as fraction of canvas
            let breathPhase = Double(i) * 1.3      // phase offset per band
            let breath = sin(time * freq * .pi * 2 + breathPhase) * breathAmp

            // A second, slower undulation adds organic feel
            let undulateFreq = 0.017 + Double(i) * 0.007
            let undulate = sin(time * undulateFreq * .pi * 2 + breathPhase + 0.8) * breathAmp * 0.5

            let actualCenterY = centerY + breath + undulate

            drawBand(
                ctx: ctx,
                size: size,
                color: color,
                centerY: actualCenterY,
                relativeHeight: relHeight,
                edgeSoftness: edgeSoftness
            )
        }

        // 3. Vignette: dark edge that gives the "light floating in darkness" quality
        drawVignette(ctx: ctx, size: size)
    }

    // Draws one band as a vertical gradient: clear → color → color → clear
    // edgeSoftness controls how much of the band height is feathered
    private func drawBand(
        ctx: GraphicsContext,
        size: CGSize,
        color: Color,
        centerY: Double,
        relativeHeight: Double,
        edgeSoftness: Double
    ) {
        let h = size.height * relativeHeight
        let top = size.height * centerY - h / 2
        let bottom = top + h

        // Feather zone height on each side
        let feather = h * edgeSoftness * 0.5

        // Build a gradient: clear at top edge → solid in middle → clear at bottom edge
        // We add a little extra clear zone above/below so bands blend smoothly
        let gradient = Gradient(stops: [
            .init(color: color.opacity(0.0), location: 0.0),
            .init(color: color.opacity(0.0), location: 0.05),
            .init(color: color.opacity(1.0), location: feather / h),
            .init(color: color.opacity(1.0), location: 1.0 - feather / h),
            .init(color: color.opacity(0.0), location: 0.95),
            .init(color: color.opacity(0.0), location: 1.0),
        ])

        let rect = CGRect(x: 0, y: top, width: size.width, height: h)

        // Draw extra-wide so horizontal bleed is invisible
        let expandedRect = CGRect(x: -size.width * 0.1,
                                  y: top,
                                  width: size.width * 1.2,
                                  height: h)

        ctx.fill(
            Path(expandedRect),
            with: .linearGradient(
                gradient,
                startPoint: CGPoint(x: 0, y: top),
                endPoint:   CGPoint(x: 0, y: bottom)
            )
        )

        // Second pass: horizontal soft vignette within the band so the band
        // doesn't reach hard edges — gives that Rothko "hovering" quality
        let hGradient = Gradient(stops: [
            .init(color: color.opacity(0.0), location: 0.0),
            .init(color: color.opacity(0.18), location: 0.06),
            .init(color: color.opacity(0.0), location: 0.12),
            .init(color: color.opacity(0.0), location: 0.88),
            .init(color: color.opacity(0.18), location: 0.94),
            .init(color: color.opacity(0.0), location: 1.0),
        ])

        ctx.fill(
            Path(expandedRect),
            with: .linearGradient(
                hGradient,
                startPoint: CGPoint(x: 0,           y: top),
                endPoint:   CGPoint(x: size.width,  y: top)
            )
        )
    }

    // Soft radial-ish vignette drawn as four gradient rects at the edges
    private func drawVignette(ctx: GraphicsContext, size: CGSize) {
        let vigColor = Color.black.opacity(0.35)

        // Top edge
        let topGrad = Gradient(colors: [vigColor, .clear])
        ctx.fill(
            Path(CGRect(x: 0, y: 0, width: size.width, height: size.height * 0.25)),
            with: .linearGradient(topGrad,
                                  startPoint: CGPoint(x: 0, y: 0),
                                  endPoint:   CGPoint(x: 0, y: size.height * 0.25))
        )

        // Bottom edge
        ctx.fill(
            Path(CGRect(x: 0, y: size.height * 0.75, width: size.width, height: size.height * 0.25)),
            with: .linearGradient(topGrad,
                                  startPoint: CGPoint(x: 0, y: size.height),
                                  endPoint:   CGPoint(x: 0, y: size.height * 0.75))
        )

        // Left edge
        let leftGrad = Gradient(colors: [vigColor, .clear])
        ctx.fill(
            Path(CGRect(x: 0, y: 0, width: size.width * 0.15, height: size.height)),
            with: .linearGradient(leftGrad,
                                  startPoint: CGPoint(x: 0,                  y: 0),
                                  endPoint:   CGPoint(x: size.width * 0.15,  y: 0))
        )

        // Right edge
        ctx.fill(
            Path(CGRect(x: size.width * 0.85, y: 0, width: size.width * 0.15, height: size.height)),
            with: .linearGradient(leftGrad,
                                  startPoint: CGPoint(x: size.width,          y: 0),
                                  endPoint:   CGPoint(x: size.width * 0.85,   y: 0))
        )
    }

    // MARK: - Helpers

    private func bandOrPlaceholder(_ bands: [RothkoPiece.BandColor], index: Int, bg: Color) -> RothkoPiece.BandColor {
        guard index < bands.count else {
            // Fade-in placeholder: transparent band at the midpoint of its neighbor
            let ref = bands.last ?? bands[0]
            return .init(color: bg, centerY: ref.centerY, relativeHeight: ref.relativeHeight, edgeSoftness: ref.edgeSoftness)
        }
        return bands[index]
    }

    private func lerp(_ a: Double, _ b: Double, t: Double) -> Double {
        a + (b - a) * t
    }
}

// MARK: - RothkoViewModel

// Drives the piece cycling and crossfade logic.
// Pieces change every ~8 minutes; crossfade takes 60 seconds.

@MainActor
final class RothkoViewModel: ObservableObject {

    @Published var fromPiece: RothkoPiece
    @Published var toPiece: RothkoPiece
    @Published var crossfade: Double = 0.0

    private var currentPalette: TimePalette
    private var currentPieceIndex: Int = 0
    private var nextPieceIndex: Int = 0

    // Seconds between piece changes (before crossfade begins)
    private let holdDuration: Double = 480   // 8 minutes
    // Seconds for the crossfade
    private let fadeDuration: Double = 60

    private var elapsed: Double = 0
    private var isFading: Bool = false

    init() {
        let tod = TimeOfDay.current()
        let palette = TimePalette.palette(for: tod)
        self.currentPalette = palette
        self.fromPiece = palette.pieces[0]
        self.toPiece   = palette.pieces[min(1, palette.pieces.count - 1)]
        self.currentPieceIndex = 0
        self.nextPieceIndex    = min(1, palette.pieces.count - 1)
    }

    func update(deltaTime dt: Double) {
        // Check if the time-of-day palette should change
        let newTOD = TimeOfDay.current()
        let newPalette = TimePalette.palette(for: newTOD)
        if newPalette.name != currentPalette.name {
            // Begin fading to the first piece of the new palette
            currentPalette = newPalette
            nextPieceIndex = 0
            beginFade()
        }

        elapsed += dt

        if isFading {
            crossfade = min(elapsed / fadeDuration, 1.0)
            if crossfade >= 1.0 {
                // Fade complete — promote toPiece → fromPiece
                fromPiece = toPiece
                currentPieceIndex = nextPieceIndex
                crossfade = 0
                isFading = false
                elapsed = 0
            }
        } else if elapsed >= holdDuration {
            beginFade()
        }
    }

    private func beginFade() {
        // Pick next piece (different from current)
        let count = currentPalette.pieces.count
        if count > 1 {
            nextPieceIndex = (currentPieceIndex + 1) % count
        } else {
            nextPieceIndex = currentPieceIndex
        }
        toPiece = currentPalette.pieces[nextPieceIndex]
        isFading = true
        elapsed = 0
    }
}
