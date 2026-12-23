import Foundation

/// Atomic native JSON persistence in Application Support so iOS storage pressure never clears player progress.
final class NativeSaveVault {
    static let shared = NativeSaveVault()

    private let ioQueue = DispatchQueue(label: "com.jianziyu.eggcake.savevault", qos: .utility)

    private var saveFileURL: URL? {
        guard let appSupport = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else {
            return nil
        }
        let dir = appSupport.appendingPathComponent("JianZiyuEggCake", isDirectory: true)
        if !FileManager.default.fileExists(atPath: dir.path) {
            try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        }
        return dir.appendingPathComponent("savegame_v1.json", isDirectory: false)
    }

    private init() {}

    func save(jsonString: String) {
        ioQueue.async { [weak self] in
            guard let url = self?.saveFileURL,
                  let data = jsonString.data(using: .utf8) else {
                return
            }
            try? data.write(to: url, options: [.atomic])
        }
    }

    func loadBase64() -> String? {
        guard let url = saveFileURL,
              FileManager.default.fileExists(atPath: url.path),
              let data = try? Data(contentsOf: url),
              !data.isEmpty else {
            return nil
        }
        return data.base64EncodedString()
    }
}
