/**
 * Darleine Abellard
 * Eulerity FDE Assignment
 *
 * JS for the restaurant-site page. Handles toggling the embedded menu
 * widget between admin mode (full CRUD, for restaurant staff) and
 * display mode (read-only, for public/customer viewing).
 */

"use strict";

(function () {
  /**
   * Initializes the page's interactive behavior.
   */
  function init() {
    console.log("restaurant-site loaded, ready for SDK embed.");
    setUpMenuModeToggle();
  }

  /**
   * Wires up the button that switches the embedded widget between
   * "admin" and "display" mode by toggling its mode attribute.
   */
  function setUpMenuModeToggle() {
    const toggleBtn = document.getElementById("toggle-menu-mode-btn");
    const widget = document.getElementById("the-menu-widget");

    toggleBtn.addEventListener("click", () => {
      const isCurrentlyDisplay = widget.getAttribute("mode") === "display";

      if (isCurrentlyDisplay) {
        widget.removeAttribute("mode");
        toggleBtn.textContent = "Switch to Customer View";
      } else {
        widget.setAttribute("mode", "display");
        toggleBtn.textContent = "Switch to Staff View";
      }
    });
  }

  init();
})();
