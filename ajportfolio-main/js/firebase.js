import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

    const firebaseConfig = {
    apiKey: "AIzaSyBLOA46VQExRSgl-tznSFxADpmtQBp1Y1Q",
    authDomain: "aj-portfolio-1e48b.firebaseapp.com",
    projectId: "aj-portfolio-1e48b",
    storageBucket: "aj-portfolio-1e48b.firebasestorage.app",
    messagingSenderId: "347903974201",
    appId: "G-EDYD9QHQZW"
    };

    const app = initializeApp(firebaseConfig);

    export const auth = getAuth(app);
    export const db = getFirestore(app);