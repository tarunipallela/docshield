import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      // 🔐 AUTH
      signIn: "Sign In",
      loginContinue: "Login to continue",
      email: "Email",
      password: "Password",
      user: "User",
      admin: "Admin",

      // 🔥 NEW (PROFESSIONAL AUTH TEXT)
      needAccount: "Don't have an account? Sign up",
      alreadyAccount: "Already have an account? Sign in",

      // 🏠 DASHBOARD
      contacts: "Contacts",
      safe: "SAFE",
      alertActive: "ALERT ACTIVE",
      lastAlert: "Last Alert",
      registered: "registered",
      noAlerts: "No alerts",
      doctorSafetySystem: "Doctor Safety System",
      checkingAccess: "Checking access...",
      demoText: "Prototype Demo — Alerts are simulated",

      // 🚨 SOS
      sosText:
        "Press SOS in case of emergency. Your location will be sent repeatedly.",
      sendingAlerts: "Telegram alert sending every 15 seconds",
      openMaps: "Open in Google Maps →",
      cancelAlert: "Cancel Alert",
      fetchingLocation: "Fetching your location...",

      // 📱 NAVIGATION
      home: "Home",
      profile: "Profile",

      // 📞 CONTACTS
      emergencyContacts: "Emergency Contacts",
      addContact: "Add Contact",
      editContact: "Edit Contact",
      updateContact: "Update Contact",
      contactAdded: "Contact Added",
      contactUpdated: "Contact Updated",
      contactDeleted: "Contact Deleted",
      limitReached: "Limit Reached",
      maxContacts: "Maximum contacts limit reached",
      contactName: "Contact name",

      // 👤 PROFILE
      personalInfo: "Personal Information",
      fullName: "Full Name",
      phone: "Phone Number",
      department: "Department",
      save: "Save Changes",
      logout: "Sign Out",
      saving: "Saving...",
      profileUpdated: "Profile Updated Successfully",

      // ⚠️ COMMON
      error: "Error",
    },
  },

  hi: {
    translation: {
      // 🔐 AUTH
      signIn: "लॉगिन",
      loginContinue: "जारी रखने के लिए लॉगिन करें",
      email: "ईमेल",
      password: "पासवर्ड",
      user: "उपयोगकर्ता",
      admin: "एडमिन",

      // 🔥 NEW
      needAccount: "खाता नहीं है? साइन अप करें",
      alreadyAccount: "पहले से खाता है? साइन इन करें",

      // 🏠 DASHBOARD
      contacts: "संपर्क",
      safe: "सुरक्षित",
      alertActive: "अलर्ट सक्रिय",
      lastAlert: "अंतिम अलर्ट",
      registered: "पंजीकृत",
      noAlerts: "कोई अलर्ट नहीं",
      doctorSafetySystem: "डॉक्टर सुरक्षा प्रणाली",
      checkingAccess: "पहुंच जांची जा रही है...",
      demoText: "डेमो — अलर्ट सिम्युलेटेड हैं",

      // 🚨 SOS
      sosText:
        "आपात स्थिति में SOS दबाएं। आपका स्थान बार-बार भेजा जाएगा।",
      sendingAlerts: "टेलीग्राम अलर्ट हर 15 सेकंड में भेजा जा रहा है",
      openMaps: "गूगल मैप्स में खोलें →",
      cancelAlert: "अलर्ट रद्द करें",
      fetchingLocation: "आपका स्थान प्राप्त किया जा रहा है...",

      // 📱 NAVIGATION
      home: "होम",
      profile: "प्रोफ़ाइल",

      // 📞 CONTACTS
      emergencyContacts: "आपातकालीन संपर्क",
      addContact: "संपर्क जोड़ें",
      editContact: "संपर्क संपादित करें",
      updateContact: "संपर्क अपडेट करें",
      contactAdded: "संपर्क जोड़ा गया",
      contactUpdated: "संपर्क अपडेट किया गया",
      contactDeleted: "संपर्क हटाया गया",
      limitReached: "सीमा पूरी हो गई",
      maxContacts: "अधिकतम संपर्क सीमा पूरी हो गई",
      contactName: "संपर्क नाम",

      // 👤 PROFILE
      personalInfo: "व्यक्तिगत जानकारी",
      fullName: "पूरा नाम",
      phone: "फ़ोन नंबर",
      department: "विभाग",
      save: "सहेजें",
      logout: "लॉग आउट",
      saving: "सहेजा जा रहा है...",
      profileUpdated: "प्रोफ़ाइल सफलतापूर्वक अपडेट हुई",

      // ⚠️ COMMON
      error: "त्रुटि",
    },
  },

  te: {
    translation: {
      // 🔐 AUTH
      signIn: "లాగిన్",
      loginContinue: "కొనసాగడానికి లాగిన్ చేయండి",
      email: "ఇమెయిల్",
      password: "పాస్‌వర్డ్",
      user: "వినియోగదారు",
      admin: "అడ్మిన్",

      // 🔥 NEW
      needAccount: "ఖాతా లేదా? నమోదు చేసుకోండి",
      alreadyAccount: "ఇప్పటికే ఖాతా ఉందా? లాగిన్ అవ్వండి",

      // 🏠 DASHBOARD
      contacts: "సంప్రదింపులు",
      safe: "సురక్షితం",
      alertActive: "అలర్ట్ యాక్టివ్",
      lastAlert: "చివరి అలర్ట్",
      registered: "నమోదైంది",
      noAlerts: "అలర్ట్ లేదు",
      doctorSafetySystem: "డాక్టర్ భద్రతా వ్యవస్థ",
      checkingAccess: "అనుమతి పరిశీలిస్తోంది...",
      demoText: "డెమో — అలర్ట్లు సిమ్యులేట్ చేయబడ్డాయి",

      // 🚨 SOS
      sosText:
        "అత్యవసర పరిస్థితిలో SOS నొక్కండి. మీ లొకేషన్ మళ్లీ మళ్లీ పంపబడుతుంది.",
      sendingAlerts: "ప్రతి 15 సెకన్లకు టెలిగ్రామ్ అలర్ట్ పంపబడుతోంది",
      openMaps: "గూగుల్ మ్యాప్స్‌లో తెరవండి →",
      cancelAlert: "అలర్ట్ రద్దు చేయండి",
      fetchingLocation: "మీ లొకేషన్ పొందబడుతోంది...",

      // 📱 NAVIGATION
      home: "హోమ్",
      profile: "ప్రొఫైల్",

      // 📞 CONTACTS
      emergencyContacts: "అత్యవసర సంప్రదింపులు",
      addContact: "సంప్రదింపు జోడించండి",
      editContact: "సంప్రదింపు సవరించండి",
      updateContact: "సంప్రదింపు నవీకరించండి",
      contactAdded: "సంప్రదింపు జోడించబడింది",
      contactUpdated: "సంప్రదింపు నవీకరించబడింది",
      contactDeleted: "సంప్రదింపు తొలగించబడింది",
      limitReached: "పరిమితి చేరుకుంది",
      maxContacts: "గరిష్ట సంప్రదింపుల పరిమితి చేరుకుంది",
      contactName: "సంప్రదింపు పేరు",

      // 👤 PROFILE
      personalInfo: "వ్యక్తిగత సమాచారం",
      fullName: "పూర్తి పేరు",
      phone: "ఫోన్ నంబర్",
      department: "శాఖ",
      save: "మార్పులను సేవ్ చేయండి",
      logout: "లాగ్ అవుట్",
      saving: "సేవ్ చేస్తున్నాం...",
      profileUpdated: "ప్రొఫైల్ విజయవంతంగా నవీకరించబడింది",

      // ⚠️ COMMON
      error: "లోపం",
    },
  },
};

// ✅ SAFE LOCAL STORAGE
const getSavedLang = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("lang") || "en";
  }
  return "en";
};

i18n.use(initReactI18next).init({
  resources,
  lng: getSavedLang(),
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;