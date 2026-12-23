import UIKit
import WebKit

/// Custom offline URL scheme handler serving bundled WebRoot assets via `egg://app/...`
/// Eliminates `file://` CORS restrictions and runs 100% offline with zero network latency.
final class LocalBundleSchemeHandler: NSObject, WKURLSchemeHandler {
    private var activeTasks = Set<ObjectIdentifier>()
    private let lock = NSLock()

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        let taskId = ObjectIdentifier(urlSchemeTask as AnyObject)
        lock.lock()
        activeTasks.insert(taskId)
        lock.unlock()

        guard let requestURL = urlSchemeTask.request.url,
              let webRoot = Bundle.main.url(forResource: "WebRoot", withExtension: nil) else {
            finishWithError(urlSchemeTask, taskId: taskId)
            return
        }

        var relativePath = requestURL.path
        while relativePath.hasPrefix("/") {
            relativePath.removeFirst()
        }
        if relativePath.isEmpty {
            relativePath = "index.html"
        }

        let targetURL = webRoot.appendingPathComponent(relativePath).standardizedFileURL
        let rootStandardized = webRoot.standardizedFileURL

        guard targetURL.path.hasPrefix(rootStandardized.path),
              let data = try? Data(contentsOf: targetURL) else {
            finishWithError(urlSchemeTask, taskId: taskId)
            return
        }

        let mime = mimeType(for: targetURL.pathExtension)
        let headers: [String: String] = [
            "Content-Type": mime,
            "Content-Length": "\(data.count)",
            "Cache-Control": "no-store",
            "Access-Control-Allow-Origin": "*"
        ]

        lock.lock()
        let isStillActive = activeTasks.remove(taskId) != nil
        lock.unlock()
        guard isStillActive else { return }

        if let response = HTTPURLResponse(
            url: requestURL,
            statusCode: 200,
            httpVersion: "HTTP/1.1",
            headerFields: headers
        ) {
            urlSchemeTask.didReceive(response)
            urlSchemeTask.didReceive(data)
            urlSchemeTask.didFinish()
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        let taskId = ObjectIdentifier(urlSchemeTask as AnyObject)
        lock.lock()
        activeTasks.remove(taskId)
        lock.unlock()
    }

    private func finishWithError(_ task: WKURLSchemeTask, taskId: ObjectIdentifier) {
        lock.lock()
        let isStillActive = activeTasks.remove(taskId) != nil
        lock.unlock()
        guard isStillActive else { return }
        task.didFailWithError(URLError(.fileDoesNotExist))
    }

    private func mimeType(for ext: String) -> String {
        switch ext.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "js", "mjs": return "application/javascript; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "svg": return "image/svg+xml"
        case "webp": return "image/webp"
        case "mp3": return "audio/mpeg"
        case "wav": return "audio/wav"
        default: return "application/octet-stream"
        }
    }
}

/// Weak proxy preventing WKUserContentController retain cycle.
final class WeakScriptMessageProxy: NSObject, WKScriptMessageHandler {
    weak var delegate: WKScriptMessageHandler?

    init(delegate: WKScriptMessageHandler) {
        self.delegate = delegate
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        delegate?.userContentController(userContentController, didReceive: message)
    }
}

/// Full-screen 120Hz ProMotion Game Host ViewController with native iOS Haptics, Save Vault & Share Sheet.
final class GameViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private var webView: WKWebView!
    private let schemeHandler = LocalBundleSchemeHandler()

    override var prefersStatusBarHidden: Bool {
        return false
    }

    override var preferredStatusBarStyle: UIStatusBarStyle {
        return .lightContent
    }

    override var prefersHomeIndicatorAutoHidden: Bool {
        return true
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.098, green: 0.063, blue: 0.043, alpha: 1.0)
        setupWebView()
        loadLocalGame()
    }

    private func setupWebView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(schemeHandler, forURLScheme: "egg")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let contentController = WKUserContentController()
        contentController.add(WeakScriptMessageProxy(delegate: self), name: "jianziyu")
        config.userContentController = contentController

        let wv = WKWebView(frame: view.bounds, configuration: config)
        wv.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        wv.navigationDelegate = self
        wv.isOpaque = true
        wv.backgroundColor = UIColor(red: 0.098, green: 0.063, blue: 0.043, alpha: 1.0)
        wv.scrollView.backgroundColor = wv.backgroundColor
        wv.scrollView.isScrollEnabled = false
        wv.scrollView.bounces = false
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        wv.scrollView.showsVerticalScrollIndicator = false
        wv.scrollView.showsHorizontalScrollIndicator = false

        if #available(iOS 16.4, *) {
            wv.isInspectable = false
        }

        view.addSubview(wv)
        self.webView = wv
    }

    private func loadLocalGame() {
        if let startURL = URL(string: "egg://app/index.html") {
            webView.load(URLRequest(url: startURL))
        }
    }

    // MARK: - WKScriptMessageHandler
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "jianziyu",
              let body = message.body as? [String: Any],
              let action = body["action"] as? String else {
            return
        }

        switch action {
        case "haptic":
            let style = body["style"] as? String ?? "light"
            NativeHapticsManager.shared.trigger(style: style)

        case "saveGame":
            if let jsonString = body["data"] as? String {
                NativeSaveVault.shared.save(jsonString: jsonString)
            }

        case "loadGame":
            if let b64 = NativeSaveVault.shared.loadBase64() {
                let js = "if (window.__onNativeSaveFromBase64) { window.__onNativeSaveFromBase64('\(b64)'); }"
                webView.evaluateJavaScript(js, completionHandler: nil)
            }

        case "sharePoster":
            if let dataUrl = body["dataUrl"] as? String {
                let shareText = body["shareText"] as? String ?? "《簡梓育雞蛋糕》台灣夜市食神傳奇"
                presentNativeShareSheet(dataUrl: dataUrl, shareText: shareText)
            }

        default:
            break
        }
    }

    private func presentNativeShareSheet(dataUrl: String, shareText: String) {
        guard let commaIdx = dataUrl.firstIndex(of: ",") else { return }
        let b64Part = String(dataUrl[dataUrl.index(after: commaIdx)...])
        guard let imgData = Data(base64Encoded: b64Part, options: .ignoreUnknownCharacters),
              let image = UIImage(data: imgData) else {
            return
        }

        let activityVC = UIActivityViewController(activityItems: [image, shareText], applicationActivities: nil)
        if let popover = activityVC.popoverPresentationController {
            popover.sourceView = self.view
            popover.sourceRect = CGRect(x: self.view.bounds.midX, y: 80, width: 1, height: 1)
            popover.permittedArrowDirections = .any
        }
        present(activityVC, animated: true)
    }
}
