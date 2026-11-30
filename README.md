# PlateShare

**Dining hall leftovers, picked up before they're thrown out.**

Dining staff post what's left at the end of a shift. Student orgs, the UMass Food Pantry and local shelters claim it, and a volunteer brings it over. We're piloting at Franklin Dining Commons.

This is the clickable MVP for UMass Amherst **Group 9**: Rahim, Harini, Bhawna, Julia and Taha.

![PlateShare home page on desktop](docs/desktop-home.png)

<p>
  <img src="docs/mobile-find-food.png" width="31%" alt="Find food screen on a phone">
  <img src="docs/mobile-post-food.png" width="31%" alt="Post food screen on a phone">
  <img src="docs/mobile-impact.png" width="31%" alt="Impact dashboard on a phone">
</p>

## Try it

There's nothing to install. Open `index.html` in any browser.

To get a shareable link (and a QR code for presentations), turn on GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / root**. The site will be at `https://btyagi-code.github.io/plateshare-mvp/`.

The demo starts with sample listings. Anything you post or claim is saved in your own browser only. Use **Reset demo** in the footer to start over.

## What each screen does

| Screen | Who it's for | What it tests |
|---|---|---|
| **Post food** | Dining staff, club event organizers | Post items, quantity, dietary tags and a pickup window. The form times itself to check that posting fits into a shift. |
| **Find food** | Student orgs, the pantry, shelters | Filter by location and diet (vegan, halal, gluten-free and more), then claim a listing. |
| **Pickups** | Volunteers | See claimed food and mark it delivered so the group knows it's on the way. |
| **Impact** | Our team, partners, instructors | Checks each MVP assumption against our targets, and copies the data as CSV for Sheets or Excel. |
| **Feedback** | Everyone | A five-question survey with an interview opt-in. |
| **Home** | First-time visitors | What PlateShare is, how we work with Food Recovery Network, and how it's funded. |

## Is the pilot working?

The Impact screen grades each assumption from our MVP Design (Worksheet 3) and Lean Business Plan (Worksheet 5):

| Assumption | On track | Not working |
|---|---|---|
| Groups will claim the food | 60% or more of listings claimed, 2+ repeat groups | Under 30% claimed |
| Pickups will happen on time | 90% collected inside the window (month 4 goal) | Under 50% |
| Posting fits into a shift | Average post under 2 minutes | Over 5 minutes |
| Franklin posts regularly | At least 3 posts a week | Rarely posts |

It also tracks pounds of food rescued against the month 12 goal of 5,000 lb. Pounds are estimated from portion sizes for now (1 tray ≈ 8 lb). Swap in real weights from dining staff during the pilot.

## Design

The look comes from real kitchen labels. Each listing is a strip of masking tape written in marker, with a colored day sticker like the ones dining halls use to date food. Everything else stays plain: steel grey, white, and UMass maroon. Type is Archivo, with Permanent Marker only on the tape.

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
| `styles.css` | All styling, including the phone layout |
| `app.js` | Screens, sample data, saving, and the impact math |
| `docs/` | Screenshots for this README |
