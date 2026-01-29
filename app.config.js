import 'dotenv/config';

export default {
  "expo": {
    "name": "PostPilot",
    "slug": "PostPilot",
    "version": "1.0.0",
    "orientation": "default",
    "icon": "./app/assets/PostPilot.png",
    "scheme": "postpilot",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.DevBella.postpilot"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./app/assets/PostPilot.png",
        "backgroundColor": "#E6F4FE"
      },
      "edgeToEdgeEnabled": true,
      "predictiveBackGestureEnabled": false,
      "package": "com.Bella.postpilot"
    },
    "web": {
      "favicon": "./app/assets/PostPilot.png"
    },
    "plugins": [
      [
        "expo-splash-screen",
        {
          "image": "./app/assets/PostPilot.png",
          "imageWidth": 200,
          "resizeMode": "contain",
          "backgroundColor": "#ffffff",
          "dark": {
            "backgroundColor": "#000000"
          }
        }
      ]
    ],
    "experiments": {
      "reactCompiler": true
    },
    "extra": {
      "eas": {
        "projectId": "ce4e0284-949d-49ea-b9c8-dfa64445f13d"
      },
      "OPENAI_API_KEY": process.env.OPENAI_API_KEY
    },
    "owner": "dreh"
  }
};