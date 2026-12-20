# PlateShare

**Full plates. Less waste.**

When a UMass dining hall has food left at the end of a shift, staff post it on PlateShare. A campus pantry, shelter or student organization reserves it for the people they serve, and a volunteer picks it up. We're piloting at Franklin Dining Commons.

**Live site:** https://btyagi-code.github.io/plateshare-mvp/

This is the clickable MVP for UMass Amherst **Group 9**: Rahim, Harini, Bhawna, Julia and Taha.

![PlateShare home page on desktop](docs/desktop-home.png)

<p>
  <img src="docs/mobile-find-food.png" width="31%" alt="Reserve screen on a phone">
  <img src="docs/mobile-post-food.png" width="31%" alt="Post food screen on a phone">
  <img src="docs/mobile-impact.png" width="31%" alt="Impact dashboard on a phone">
</p>

## Try it

There's nothing to install. Open `index.html` in any browser.

To get a shareable link (and a QR code for presentations), turn on GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / root**. The site will be at `https://btyagi-code.github.io/plateshare-mvp/`.

The demo starts with sample listings. Anything you post or reserve is saved in your own browser only. Use **Reset demo** in the footer to start over.

## The landing page

The home page is for anyone hearing about PlateShare for the first time. It has:

- **Sign-up buttons** for dining halls and for organizations
- **How it works:** the four features in the order a pickup happens, each opening in the demo
- **Why us:** how PlateShare differs from Food Recovery Network, and why starting inside UMass Dining is our edge
- **Food safety:** how food stays safe from the dining hall to the organization's door, plus our free, accessible and private commitments
- **Funding:** how we cover costs while the food stays free
- **Feedback:** our Google Form, shown right on the page (on the GitHub Pages site; the Claude preview opens it in a new tab)
- **About us:** team, contact, socials

To add the team email, social links or a Google Form, fill in `CONFIG` at the top of `app.js`.

## The demo screens

| Screen | Who it's for | What it tests |
|---|---|---|
| **Post food** | Dining staff, club event organizers | Post items, quantity, dietary tags and a pickup window. The form times itself to check that posting fits into a shift. |
| **Reserve** | Pantries, shelters, student organizations | Filter by location and diet, then reserve food for the people they serve. |
| **Pickups** | Volunteers | See reserved food and mark it delivered so the organization knows it's on the way. |
| **Impact** | Our team, partners, instructors | Checks each MVP assumption against our targets, and copies the data as CSV for Sheets or Excel. |
| **Feedback** | Everyone | A five-question survey with an interview opt-in. |

## Is the pilot working?

The Impact screen grades each assumption from our MVP Design (Worksheet 3) and Lean Business Plan (Worksheet 5):

| Assumption | On track | Not working |
|---|---|---|
| Organizations will reserve the food | 60% or more of listings reserved, 2+ repeat groups | Under 30% reserved |
| Pickups will happen on time | 90% collected inside the window (month 4 goal) | Under 50% |
| Posting fits into a shift | Average post under 2 minutes | Over 5 minutes |
| Franklin posts regularly | At least 3 posts a week | Rarely posts |

It also tracks pounds of food rescued against the month 12 goal of 5,000 lb. Pounds are estimated from portion sizes for now (1 tray ≈ 8 lb). Swap in real weights from dining staff during the pilot.

## Design

Every color comes from the logo: the cream paper, the plate's beige, the warm hand tones, and the brown "Plate Share" script, which is the main brand color. The tagline is "Full plates. Less waste."

There are a few 3D touches. The logo plate floats and tilts toward your pointer, with a live food label and a "Reserved" tag hovering at different depths in front of it. The four feature cards lean toward the pointer, and their number badges look like small plates. Motion turns off for anyone who has reduced motion set on their device.

Listings look like the masking-tape labels kitchens stick on pans, with a colored day sticker. Type is Archivo, with Permanent Marker only on the tape.

It's built for phones first:
- the menu becomes a bottom tab bar within thumb reach
- every button is at least 44px tall
- form buttons stay pinned near the bottom of the screen
- form text is 16px, so iPhones don't zoom in
- there's space for the iPhone home bar

## What's next

- **A shared database** (for example, Supabase's free tier), so staff, groups and volunteers on different phones see the same listings. This is what turns the demo into a real pilot.
- Email or text alerts when food is posted.
- A food-safety sign-off process agreed with UMass Dining.
- Real food weights in place of estimates.

## Files

| File | What's in it |
|---|---|
| `index.html` | Page layout and navigation |
| `assets/` | Logo and icons |
| `styles.css` | All styling, including the phone layout |
| `app.js` | Screens, sample data, saving, and the impact math |
| `docs/` | Screenshots for this README |
