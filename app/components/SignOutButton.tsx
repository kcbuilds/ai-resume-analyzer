import React from "react";
import { useNavigate } from "react-router";
import { usePuterStore } from "../lib/puter";

export default function SignOutButton() {
  const { auth } = usePuterStore();
  const navigate = useNavigate();

  const handleSignOut = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await auth.signOut(); // calls window.puter.auth.signOut()
      alert("You have been signed out successfully!");
      navigate("/auth"); // redirect to login page
    } catch (error) {
      console.error("Sign-out failed:", error);
      alert("Sign-out failed. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSignOut}>
      {/* Button classes: primary-button p-3 sets the style and padding.
        flex justify-center items-center centers the image inside.
      */}
      <button className="bg-red-600 rounded-4xl font-semibold hover:bg-red-700 transition p-3 flex justify-center w-fit items-center" type="submit"> 
        {/* CORRECT WAY TO REFERENCE PUBLIC FOLDER ASSETS: Use the absolute path from the root */}
        <img 
          src="../images/exit.png" 
          alt="Sign Out" 
          className="w-7 h-7 " // Sets the size of the icon (20px x 20px)
        />
      </button>
    </form>
  );
}