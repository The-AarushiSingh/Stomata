// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "stomata-3b523.firebaseapp.com",
  projectId: "stomata-3b523",
  storageBucket: "stomata-3b523.firebasestorage.app",
  messagingSenderId: "795464174947",
  appId: "1:795464174947:web:3dd7923a7616e1b7a85756",
  measurementId: "G-P1ZXJ517N9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth=getAuth(app)
const analytics = getAnalytics(app);

export{app,auth}