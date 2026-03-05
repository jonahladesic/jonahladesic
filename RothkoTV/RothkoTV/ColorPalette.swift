import SwiftUI

// Each "piece" is a Rothko-like composition: a background color and 2–3 floating bands.
struct RothkoPiece {
    let background: Color
    let bands: [BandColor]   // top to bottom order

    struct BandColor {
        let color: Color
        // Normalized center Y position (0 = top, 1 = bottom)
        let centerY: Double
        // Normalized height (fraction of canvas height)
        let relativeHeight: Double
        // How much of the band height is soft edge (0 = hard, 1 = all feather)
        let edgeSoftness: Double
    }
}

// A palette is a collection of pieces that feel thematically related.
// We cycle through pieces within a palette over time.
struct TimePalette {
    let name: String
    let pieces: [RothkoPiece]
}

enum TimeOfDay {
    case lateNight   // 12am–5am
    case dawn        // 5am–8am
    case morning     // 8am–12pm
    case afternoon   // 12pm–5pm
    case goldenHour  // 5pm–7:30pm
    case dusk        // 7:30pm–9pm
    case evening     // 9pm–12am

    static func current(from date: Date = Date()) -> TimeOfDay {
        let hour = Calendar.current.component(.hour, from: date)
        let minute = Calendar.current.component(.minute, from: date)
        let t = Double(hour) + Double(minute) / 60.0
        switch t {
        case 0..<5:    return .lateNight
        case 5..<8:    return .dawn
        case 8..<12:   return .morning
        case 12..<17:  return .afternoon
        case 17..<19.5: return .goldenHour
        case 19.5..<21: return .dusk
        default:       return .evening
        }
    }

    // 0–1 progress through the current period (for blending toward next)
    static func periodProgress(from date: Date = Date()) -> Double {
        let hour = Calendar.current.component(.hour, from: date)
        let minute = Calendar.current.component(.minute, from: date)
        let second = Calendar.current.component(.second, from: date)
        let t = Double(hour) * 3600 + Double(minute) * 60 + Double(second)

        let boundaries: [(start: Double, end: Double)] = [
            (0,     5*3600),
            (5*3600, 8*3600),
            (8*3600, 12*3600),
            (12*3600, 17*3600),
            (17*3600, 19.5*3600),
            (19.5*3600, 21*3600),
            (21*3600, 24*3600),
        ]
        for b in boundaries where t >= b.start && t < b.end {
            return (t - b.start) / (b.end - b.start)
        }
        return 0
    }
}

// MARK: - Palette Library

extension TimePalette {

    // Late night: near-black with dark wine and slate
    static let lateNight = TimePalette(name: "Late Night", pieces: [
        RothkoPiece(
            background: Color(red: 0.04, green: 0.02, blue: 0.06),
            bands: [
                .init(color: Color(red: 0.16, green: 0.04, blue: 0.10), centerY: 0.30, relativeHeight: 0.42, edgeSoftness: 0.45),
                .init(color: Color(red: 0.06, green: 0.06, blue: 0.14), centerY: 0.74, relativeHeight: 0.32, edgeSoftness: 0.50),
            ]
        ),
        RothkoPiece(
            background: Color(red: 0.03, green: 0.03, blue: 0.08),
            bands: [
                .init(color: Color(red: 0.12, green: 0.08, blue: 0.18), centerY: 0.25, relativeHeight: 0.38, edgeSoftness: 0.48),
                .init(color: Color(red: 0.08, green: 0.03, blue: 0.08), centerY: 0.72, relativeHeight: 0.36, edgeSoftness: 0.50),
            ]
        ),
    ])

    // Dawn: purples giving way to warm rose and amber
    static let dawn = TimePalette(name: "Dawn", pieces: [
        RothkoPiece(
            background: Color(red: 0.10, green: 0.06, blue: 0.16),
            bands: [
                .init(color: Color(red: 0.58, green: 0.24, blue: 0.28), centerY: 0.28, relativeHeight: 0.40, edgeSoftness: 0.42),
                .init(color: Color(red: 0.22, green: 0.10, blue: 0.26), centerY: 0.72, relativeHeight: 0.34, edgeSoftness: 0.48),
            ]
        ),
        RothkoPiece(
            background: Color(red: 0.18, green: 0.08, blue: 0.14),
            bands: [
                .init(color: Color(red: 0.80, green: 0.42, blue: 0.20), centerY: 0.30, relativeHeight: 0.44, edgeSoftness: 0.40),
                .init(color: Color(red: 0.40, green: 0.16, blue: 0.22), centerY: 0.74, relativeHeight: 0.30, edgeSoftness: 0.50),
            ]
        ),
        RothkoPiece(
            background: Color(red: 0.22, green: 0.12, blue: 0.18),
            bands: [
                .init(color: Color(red: 0.70, green: 0.36, blue: 0.24), centerY: 0.26, relativeHeight: 0.36, edgeSoftness: 0.44),
                .init(color: Color(red: 0.50, green: 0.20, blue: 0.30), centerY: 0.68, relativeHeight: 0.40, edgeSoftness: 0.46),
            ]
        ),
    ])

    // Morning: warm gold, soft ochre, creamy light
    static let morning = TimePalette(name: "Morning", pieces: [
        RothkoPiece(
            background: Color(red: 0.92, green: 0.82, blue: 0.60),
            bands: [
                .init(color: Color(red: 0.88, green: 0.60, blue: 0.22), centerY: 0.32, relativeHeight: 0.42, edgeSoftness: 0.40),
                .init(color: Color(red: 0.70, green: 0.46, blue: 0.18), centerY: 0.74, relativeHeight: 0.32, edgeSoftness: 0.46),
            ]
        ),
        RothkoPiece(
            background: Color(red: 0.96, green: 0.88, blue: 0.68),
            bands: [
                .init(color: Color(red: 0.94, green: 0.72, blue: 0.30), centerY: 0.28, relativeHeight: 0.44, edgeSoftness: 0.38),
                .init(color: Color(red: 0.78, green: 0.54, blue: 0.20), centerY: 0.76, relativeHeight: 0.30, edgeSoftness: 0.48),
            ]
        ),
    ])

    // Afternoon: classic Rothko reds, ochre, black on dark red
    static let afternoon = TimePalette(name: "Afternoon", pieces: [
        // "Orange and Red on Red" feeling
        RothkoPiece(
            background: Color(red: 0.54, green: 0.10, blue: 0.06),
            bands: [
                .init(color: Color(red: 0.88, green: 0.38, blue: 0.08), centerY: 0.30, relativeHeight: 0.44, edgeSoftness: 0.40),
                .init(color: Color(red: 0.36, green: 0.06, blue: 0.04), centerY: 0.74, relativeHeight: 0.32, edgeSoftness: 0.48),
            ]
        ),
        // "No. 14" red/orange/yellow
        RothkoPiece(
            background: Color(red: 0.62, green: 0.18, blue: 0.08),
            bands: [
                .init(color: Color(red: 0.92, green: 0.60, blue: 0.12), centerY: 0.26, relativeHeight: 0.38, edgeSoftness: 0.42),
                .init(color: Color(red: 0.70, green: 0.22, blue: 0.10), centerY: 0.70, relativeHeight: 0.38, edgeSoftness: 0.44),
            ]
        ),
        // "Black on Maroon" feeling
        RothkoPiece(
            background: Color(red: 0.28, green: 0.06, blue: 0.06),
            bands: [
                .init(color: Color(red: 0.08, green: 0.04, blue: 0.04), centerY: 0.28, relativeHeight: 0.46, edgeSoftness: 0.46),
                .init(color: Color(red: 0.44, green: 0.10, blue: 0.08), centerY: 0.76, relativeHeight: 0.30, edgeSoftness: 0.50),
            ]
        ),
    ])

    // Golden hour: deep amber, burnt sienna, dusty rose
    static let goldenHour = TimePalette(name: "Golden Hour", pieces: [
        RothkoPiece(
            background: Color(red: 0.62, green: 0.28, blue: 0.08),
            bands: [
                .init(color: Color(red: 0.90, green: 0.52, blue: 0.16), centerY: 0.28, relativeHeight: 0.44, edgeSoftness: 0.38),
                .init(color: Color(red: 0.44, green: 0.14, blue: 0.08), centerY: 0.74, relativeHeight: 0.34, edgeSoftness: 0.46),
            ]
        ),
        RothkoPiece(
            background: Color(red: 0.50, green: 0.18, blue: 0.10),
            bands: [
                .init(color: Color(red: 0.84, green: 0.44, blue: 0.20), centerY: 0.30, relativeHeight: 0.40, edgeSoftness: 0.40),
                .init(color: Color(red: 0.34, green: 0.10, blue: 0.10), centerY: 0.72, relativeHeight: 0.36, edgeSoftness: 0.48),
            ]
        ),
    ])

    // Dusk: deep violet, plum, fading amber
    static let dusk = TimePalette(name: "Dusk", pieces: [
        RothkoPiece(
            background: Color(red: 0.20, green: 0.08, blue: 0.22),
            bands: [
                .init(color: Color(red: 0.60, green: 0.24, blue: 0.16), centerY: 0.28, relativeHeight: 0.42, edgeSoftness: 0.42),
                .init(color: Color(red: 0.14, green: 0.06, blue: 0.20), centerY: 0.72, relativeHeight: 0.34, edgeSoftness: 0.48),
            ]
        ),
        RothkoPiece(
            background: Color(red: 0.14, green: 0.06, blue: 0.18),
            bands: [
                .init(color: Color(red: 0.44, green: 0.16, blue: 0.28), centerY: 0.26, relativeHeight: 0.40, edgeSoftness: 0.44),
                .init(color: Color(red: 0.10, green: 0.04, blue: 0.16), centerY: 0.74, relativeHeight: 0.36, edgeSoftness: 0.50),
            ]
        ),
    ])

    // Evening: deep blues and dark burgundy
    static let evening = TimePalette(name: "Evening", pieces: [
        RothkoPiece(
            background: Color(red: 0.06, green: 0.06, blue: 0.16),
            bands: [
                .init(color: Color(red: 0.26, green: 0.08, blue: 0.12), centerY: 0.30, relativeHeight: 0.42, edgeSoftness: 0.44),
                .init(color: Color(red: 0.08, green: 0.08, blue: 0.22), centerY: 0.74, relativeHeight: 0.32, edgeSoftness: 0.50),
            ]
        ),
        RothkoPiece(
            background: Color(red: 0.04, green: 0.04, blue: 0.14),
            bands: [
                .init(color: Color(red: 0.18, green: 0.06, blue: 0.18), centerY: 0.28, relativeHeight: 0.44, edgeSoftness: 0.46),
                .init(color: Color(red: 0.10, green: 0.10, blue: 0.24), centerY: 0.76, relativeHeight: 0.30, edgeSoftness: 0.48),
            ]
        ),
    ])

    static func palette(for timeOfDay: TimeOfDay) -> TimePalette {
        switch timeOfDay {
        case .lateNight:   return .lateNight
        case .dawn:        return .dawn
        case .morning:     return .morning
        case .afternoon:   return .afternoon
        case .goldenHour:  return .goldenHour
        case .dusk:        return .dusk
        case .evening:     return .evening
        }
    }
}

// MARK: - Interpolation helpers

extension Color {
    // Linear interpolation between two Colors (via UIColor components)
    func lerp(to other: Color, t: Double) -> Color {
        let a = UIColor(self).rgba
        let b = UIColor(other).rgba
        return Color(
            red:   a.r + (b.r - a.r) * t,
            green: a.g + (b.g - a.g) * t,
            blue:  a.b + (b.b - a.b) * t,
            opacity: a.a + (b.a - a.a) * t
        )
    }
}

extension UIColor {
    var rgba: (r: Double, g: Double, b: Double, a: Double) {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        getRed(&r, green: &g, blue: &b, alpha: &a)
        return (Double(r), Double(g), Double(b), Double(a))
    }
}
