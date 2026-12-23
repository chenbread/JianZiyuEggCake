import SwiftUI
import UIKit

@main
struct JianZiyuEggCakeApp: App {
    var body: some Scene {
        WindowGroup {
            GameRootContainerView()
                .ignoresSafeArea()
                .preferredColorScheme(.dark)
        }
    }
}

struct GameRootContainerView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GameViewController {
        return GameViewController()
    }

    func updateUIViewController(_ uiViewController: GameViewController, context: Context) {
        // Managed internally by GameViewController
    }
}
