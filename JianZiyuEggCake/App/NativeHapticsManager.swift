import UIKit
import CoreHaptics

/// Tactile cast-iron baking haptics manager combining CoreHaptics patterns with UIFeedbackGenerator fallbacks.
final class NativeHapticsManager {
    static let shared = NativeHapticsManager()

    private var engine: CHHapticEngine?
    private let supportsCoreHaptics: Bool

    private let lightGen = UIImpactFeedbackGenerator(style: .light)
    private let mediumGen = UIImpactFeedbackGenerator(style: .medium)
    private let heavyGen = UIImpactFeedbackGenerator(style: .heavy)
    private let rigidGen = UIImpactFeedbackGenerator(style: .rigid)
    private let softGen = UIImpactFeedbackGenerator(style: .soft)
    private let notifyGen = UINotificationFeedbackGenerator()

    private init() {
        supportsCoreHaptics = CHHapticEngine.capabilitiesForHardware().supportsHaptics
        if supportsCoreHaptics {
            prepareEngine()
        }
        lightGen.prepare()
        mediumGen.prepare()
        rigidGen.prepare()
    }

    private func prepareEngine() {
        do {
            let eng = try CHHapticEngine()
            eng.isAutoShutdownEnabled = true
            eng.resetHandler = { [weak self] in
                try? self?.engine?.start()
            }
            try eng.start()
            self.engine = eng
        } catch {
            self.engine = nil
        }
    }

    func trigger(style: String) {
        DispatchQueue.main.async { [weak self] in
            self?.performHaptic(style: style)
        }
    }

    private func performHaptic(style: String) {
        switch style {
        case "pour":
            softGen.impactOccurred(intensity: 0.65)
        case "filling":
            lightGen.impactOccurred(intensity: 0.8)
        case "flipGood":
            rigidGen.impactOccurred(intensity: 0.85)
        case "flipPerfect":
            if !playCustomPattern(events: [
                (0.0, 0.9, 0.85),
                (0.07, 0.65, 0.7),
                (0.15, 1.0, 0.95)
            ]) {
                rigidGen.impactOccurred(intensity: 1.0)
            }
        case "harvest":
            mediumGen.impactOccurred(intensity: 0.85)
        case "serve":
            notifyGen.notificationOccurred(.success)
        case "coin":
            lightGen.impactOccurred(intensity: 0.6)
        case "burn", "error":
            notifyGen.notificationOccurred(.error)
        case "fever", "gacha":
            if !playCustomPattern(events: [
                (0.0, 0.85, 0.6),
                (0.08, 0.85, 0.75),
                (0.16, 0.95, 0.85),
                (0.26, 1.0, 1.0)
            ]) {
                heavyGen.impactOccurred(intensity: 1.0)
            }
        case "heavy":
            heavyGen.impactOccurred()
        case "medium":
            mediumGen.impactOccurred()
        default:
            lightGen.impactOccurred(intensity: 0.55)
        }
    }

    private func playCustomPattern(events: [(TimeInterval, Float, Float)]) -> Bool {
        guard supportsCoreHaptics, let engine = engine else { return false }
        do {
            try engine.start()
            let chEvents: [CHHapticEvent] = events.map { (time, intensity, sharpness) in
                let p1 = CHHapticEventParameter(parameterID: .hapticIntensity, value: intensity)
                let p2 = CHHapticEventParameter(parameterID: .hapticSharpness, value: sharpness)
                return CHHapticEvent(eventType: .hapticTransient, parameters: [p1, p2], relativeTime: time)
            }
            let pattern = try CHHapticPattern(events: chEvents, parameters: [])
            let player = try engine.makePlayer(with: pattern)
            try player.start(atTime: CHHapticTimeImmediate)
            return true
        } catch {
            return false
        }
    }
}
