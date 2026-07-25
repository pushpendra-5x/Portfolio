// ==========================================================
// FIREBASE CONFIG
// ==========================================================
// 1. Go to https://console.firebase.google.com
// 2. Create a project (free "Spark" plan is enough)
// 3. Project settings -> General -> "Your apps" -> Web app (</>)
// 4. Copy the config object Firebase gives you and paste it below
// 5. In the left sidebar, go to Build -> Firestore Database -> Create database
//    (start in "test mode" for now, lock it down later — see SETUP_INSTRUCTIONS.md)
// ==========================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
