"use strict";
// A list as a Google Sheet in the visitor's own Drive. export.js opens this page
// and leaves the Excel file in the browser's own cache; Google asks the visitor
// for permission (only for files this site makes: "drive.file"), and the file
// goes from the browser straight to their Drive. We have no server, so we see
// nothing of it. The permission is used once and never stored.

(() => {
  const { GOOGLE_ID, GOOGLE_BOX } = window.Export;
  const $ = (id) => document.getElementById(id);
  const HERE = `${location.origin}${location.pathname}`;
  const SHEET = "application/vnd.google-apps.spreadsheet";
  const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  const KEY = "google-sheet";
  const mine = {
    get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (_) { return null; } },
    set(v) { try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY); } catch (_) { /* private window */ } },
  };
  let slow = 0;

  function say(title, text, act) {
    clearTimeout(slow);
    $("gs-title").textContent = title;
    if (text !== undefined) $("gs-text").textContent = text;
    $("gs-do").replaceChildren();
    if (!act) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn btn-ink"; b.textContent = act[0];
    b.addEventListener("click", act[1]);
    $("gs-do").append(b);
  }
  const close = ["Close this tab", () => window.close()];
  const again = ["Try again", () => ask()];

  function ask() {
    const job = mine.get();
    if (!job) return say("This page needs a list.", "Close this tab, choose what you want on the site, press Export and then Google Sheets.", close);
    const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    mine.set({ ...job, state });
    location.replace(`https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: GOOGLE_ID, redirect_uri: HERE, response_type: "token", scope: "https://www.googleapis.com/auth/drive.file", state })}`);
  }

  async function upload(token) {
    const job = mine.get();
    say("Making your sheet…", "A few seconds, a little longer for a long list.");
    const box = await caches.open(GOOGLE_BOX), saved = await box.match(job.id);
    if (!saved) return say("Your list is no longer here.", "Close this tab and press Google Sheets once more.", close);
    const file = await saved.blob();
    const start = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,webViewLink", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": XLSX },
      body: JSON.stringify({ name: job.name, mimeType: SHEET }),
    });
    const to = start.ok && start.headers.get("location");
    if (!to || !to.startsWith("https://www.googleapis.com/")) throw new Error(String(start.status));
    const done = await fetch(to, { method: "PUT", headers: { "content-type": XLSX }, body: file });
    if (!done.ok) throw new Error(String(done.status));
    const made = await done.json();
    if (!/^https:\/\/docs\.google\.com\//.test(made.webViewLink || "")) throw new Error("no link");
    await box.delete(job.id);
    mine.set(null);
    location.replace(made.webViewLink);
  }

  async function start() {
    const said = new URLSearchParams(location.hash.slice(1)), job = mine.get();
    history.replaceState(null, "", location.pathname); // the permission does not stay in the address
    if (said.get("list")) { mine.set({ id: said.get("list"), name: (said.get("name") || "Startups").slice(0, 120) }); return ask(); }
    if (said.get("stop")) return say("That didn’t work.", said.get("stop").slice(0, 200), close);
    if (said.has("access_token") || said.has("error")) {
      if (!job || !job.state || said.get("state") !== job.state) return say("This link is too old.", "Close this tab and press Google Sheets once more.", close);
      if (said.has("error")) return say("No sheet was made.", said.get("error") === "access_denied" ? "You said no to Google, and that is fine: Excel and Copy work without it." : `Google answered “${said.get("error").slice(0, 60)}”.`, again);
      if (!(said.get("scope") || "drive.file").includes("drive.file")) return say("No sheet was made.", "Google needs the tick next to “files used with this app”: without it nothing can be put into your Drive.", again);
      try { await upload(said.get("access_token")); } catch (err) {
        say("Google did not take the list.", `${/^\d+$/.test(err.message) ? `Its answer was ${err.message}. ` : ""}Nothing was made. Try again, or use Excel and open the file in Google Sheets.`, again);
      }
      return;
    }
    slow = setTimeout(() => say("This takes too long.", "Close this tab and press Google Sheets once more.", close), 90000);
  }
  // The page that opened this tab says here when the list is ready.
  addEventListener("hashchange", () => { if (/[#&](list|stop)=/.test(location.hash)) start(); });
  start();
})();
