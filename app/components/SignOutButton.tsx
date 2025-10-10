// SignOutButton.tsx

import React, { useCallback } from "react";
import { useNavigate } from "react-router";
// 💡 CHANGE: Switched to the ArrowLeftOnRectangleIcon, which is often used 
// for "Log Out" and ensures better compatibility across Heroicons versions.
import { usePuterStore } from "~/lib/puter";

export default function SignOutButton() {
  const { auth } = usePuterStore();
  const navigate = useNavigate();

  const handleSignOut = useCallback(async () => {
    try {
      await auth.signOut();
      navigate("/auth"); 
    } catch (error) {
      console.error("Sign-out failed:", error);
      alert("Sign-out failed. Please try again.");
    }
  }, [auth, navigate]);

  return (
    <button
      onClick={handleSignOut}
      aria-label="Sign out"
      type="button"
      // Stylings remain the same as the last correction
      className="secondary-button p-2 sm:p-3 flex items-center justify-center 
                 text-gray-700 hover:text-white hover:bg-red-500 
                 transition duration-200 rounded-full"
    >
      {/* 💡 REPLACEMENT: Using the new icon component */}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="h-5 w-5 sm:h-6 sm:w-6">
  <path fill-rule="evenodd" d="M16.5 3.75a1.5 1.5 0 0 1 1.5 1.5v13.5a1.5 1.5 0 0 1-1.5 1.5h-6a1.5 1.5 0 0 1-1.5-1.5V15a.75.75 0 0 0-1.5 0v3.75a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V5.25a3 3 0 0 0-3-3h-6a3 3 0 0 0-3 3V9A.75.75 0 1 0 9 9V5.25a1.5 1.5 0 0 1 1.5-1.5h6ZM5.78 8.47a.75.75 0 0 0-1.06 0l-3 3a.75.75 0 0 0 0 1.06l3 3a.75.75 0 0 0 1.06-1.06l-1.72-1.72H15a.75.75 0 0 0 0-1.5H4.06l1.72-1.72a.75.75 0 0 0 0-1.06Z" clip-rule="evenodd" />
</svg>
    </button>
  );
}