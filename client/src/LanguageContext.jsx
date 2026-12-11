
import React, { createContext, useContext, useState } from "react";

const LanguageContext = createContext();

const translations = {
  en: {
    dashboard: "Dashboard",
    profile: "Profile",
    logout: "Logout",
    welcome: "Welcome Back",
    welcomeText: "Never forget where you kept your things.",
    addObject: "Add New Object",
    totalObjects: "Total Objects",
    favorites: "Favorites",
    locations: "Locations",
    myObjects: "My Objects",
    findObjects: "Find your stored items easily.",
    search: "Search objects, categories or locations...",
    loading: "Loading your objects...",
    category: "Category",
    notes: "Notes",
    view: "View",
    edit: "Edit",
    remove: "Remove",
    favorite: "Favorite",
    delete: "Delete",
    noObjects: "No objects found. Add your first object!",
    deleteConfirm: "Are you sure you want to delete this object?",
    deleted: "Object deleted successfully!",
    deleteFailed: "Failed to delete object",
    favoriteFailed: "Failed to update favorite",
    loadFailed: "Unable to load objects",
    language: "Language"
  },

  ta: {
    dashboard: "முகப்பு",
    profile: "சுயவிவரம்",
    logout: "வெளியேறு",
    welcome: "மீண்டும் வருக",
    welcomeText: "உங்கள் பொருட்களை எங்கு வைத்தீர்கள் என்பதை இனி மறக்க வேண்டாம்.",
    addObject: "புதிய பொருளைச் சேர்",
    totalObjects: "மொத்த பொருட்கள்",
    favorites: "பிடித்தவை",
    locations: "இடங்கள்",
    myObjects: "எனது பொருட்கள்",
    findObjects: "உங்கள் பொருட்களை எளிதாகக் கண்டறியுங்கள்.",
    search: "பொருட்கள், வகைகள் அல்லது இடங்களைத் தேடுங்கள்...",
    loading: "உங்கள் பொருட்கள் ஏற்றப்படுகின்றன...",
    category: "வகை",
    notes: "குறிப்புகள்",
    view: "பார்",
    edit: "திருத்து",
    remove: "நீக்கு",
    favorite: "பிடித்தவை",
    delete: "அழி",
    noObjects: "பொருட்கள் எதுவும் இல்லை. முதல் பொருளைச் சேர்க்கவும்!",
    deleteConfirm: "இந்தப் பொருளை நிச்சயமாக நீக்க விரும்புகிறீர்களா?",
    deleted: "பொருள் வெற்றிகரமாக நீக்கப்பட்டது!",
    deleteFailed: "பொருளை நீக்க முடியவில்லை",
    favoriteFailed: "பிடித்ததை மாற்ற முடியவில்லை",
    loadFailed: "பொருட்களை ஏற்ற முடியவில்லை",
    language: "மொழி"
  },

  hi: {
    dashboard: "डैशबोर्ड",
    profile: "प्रोफ़ाइल",
    logout: "लॉग आउट",
    welcome: "वापसी पर स्वागत है",
    welcomeText: "अब कभी न भूलें कि आपने अपनी चीज़ें कहाँ रखी हैं।",
    addObject: "नई वस्तु जोड़ें",
    totalObjects: "कुल वस्तुएँ",
    favorites: "पसंदीदा",
    locations: "स्थान",
    myObjects: "मेरी वस्तुएँ",
    findObjects: "अपनी रखी हुई वस्तुएँ आसानी से खोजें।",
    search: "वस्तुएँ, श्रेणियाँ या स्थान खोजें...",
    loading: "आपकी वस्तुएँ लोड हो रही हैं...",
    category: "श्रेणी",
    notes: "नोट्स",
    view: "देखें",
    edit: "संपादित करें",
    remove: "हटाएँ",
    favorite: "पसंदीदा",
    delete: "मिटाएँ",
    noObjects: "कोई वस्तु नहीं मिली। अपनी पहली वस्तु जोड़ें!",
    deleteConfirm: "क्या आप वाकई इस वस्तु को हटाना चाहते हैं?",
    deleted: "वस्तु सफलतापूर्वक हटा दी गई!",
    deleteFailed: "वस्तु हटाने में विफल",
    favoriteFailed: "पसंदीदा अपडेट करने में विफल",
    loadFailed: "वस्तुएँ लोड नहीं हो सकीं",
    language: "भाषा"
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(
    () => localStorage.getItem("appLanguage") || "en"
  );

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem("appLanguage", lang);
  };

  const t = (key) => translations[language]?.[key] || translations.en[key] || key;

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
