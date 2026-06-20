import { initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDAd2SFyyFFZm3Aj2ikoZQR-wWzCudU79c",
  authDomain: "automated-ranger-nw2h4.firebaseapp.com",
  projectId: "automated-ranger-nw2h4",
  storageBucket: "automated-ranger-nw2h4.firebasestorage.app",
  messagingSenderId: "432971391185",
  appId: "1:432971391185:web:992d7d3cf1ed603e0425f0"
};

const app = initializeApp(firebaseConfig);
const firestoreDbId = "ai-studio-e4d9ecff-af93-4d02-94f5-215fbac285b4";

export const db = initializeFirestore(app, {}, firestoreDbId);
