// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from 'firebase/auth'
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAg6q7evAjcuTmPKh-39DQrqZumtsFYQAQ",
  authDomain: "banana-buddy-9163a.firebaseapp.com",
  projectId: "banana-buddy-9163a",
  storageBucket: "banana-buddy-9163a.firebasestorage.app",
  messagingSenderId: "147780233121",
  appId: "1:147780233121:web:bbe9f2e519c83f32954de0",
  measurementId: "G-4LX5TN67M1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app)

export default app