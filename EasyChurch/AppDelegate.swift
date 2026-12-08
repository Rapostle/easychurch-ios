import UIKit
import UserNotifications
import WebKit

// EC_IOS_PUSH_V1
@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    // Apple gave this phone its notification address
    func application(_ application: UIApplication,
                     didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        let hex = deviceToken.map { String(format: "%02x", $0) }.joined()
        ecPushDeliver(status: "ok", token: hex)
    }

    func application(_ application: UIApplication,
                     didFailToRegisterForRemoteNotificationsWithError error: Error) {
        ecPushDeliver(status: "error", token: "")
    }

    // Show the notification even while the app is open
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner, .list, .sound])
    }

    // Tapping a notification opens its page, but only on easychurch.site
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                didReceive response: UNNotificationResponse,
                                withCompletionHandler completionHandler: @escaping () -> Void) {
        if let u = response.notification.request.content.userInfo["url"] as? String,
           let url = URL(string: u), url.host == "easychurch.site" {
            DispatchQueue.main.async {
                EasyChurch.webView?.load(URLRequest(url: url))
            }
        }
        completionHandler()
    }
}

// Called when the web page asks to turn notifications on
func ecPushRequest() {
    UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
        DispatchQueue.main.async {
            if granted {
                UIApplication.shared.registerForRemoteNotifications()
            } else {
                ecPushDeliver(status: "denied", token: "")
            }
        }
    }
}

// Hands the result back to the web page
func ecPushDeliver(status: String, token: String) {
    let js = "window.ecApnsResult && window.ecApnsResult('\(status)','\(token)')"
    DispatchQueue.main.async {
        EasyChurch.webView?.evaluateJavaScript(js, completionHandler: nil)
    }
}
