# Together Mate Calendar web demo

This is a static browser-based demo of the calendar. It does not use a server,
account system, or shared database. Demo profiles are for trying the interface,
not authentication.

## Run locally

From the project directory, start a static server:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/web/> in a browser. Serving the files over HTTP is
necessary for JavaScript modules and browser storage.

## Publish free with GitHub Pages

1. Push this project to a GitHub repository on the `main` branch.
2. In the repository, open **Settings → Pages**.
3. Set the build and deployment source to **GitHub Actions**.
4. The workflow at `.github/workflows/pages.yml` publishes the `web/` folder.
5. After the workflow succeeds, GitHub Pages displays the public site URL in
   the Pages settings and workflow deployment.

The workflow redeploys whenever changes are pushed to `main`.

## Demo data and privacy

- Schedules, friends, groups, preferences, and date notes are stored in this
  browser's `localStorage`.
- Photo files are stored in this browser's `IndexedDB`.
- Data is not synchronized to other people, devices, or browsers.
- The demo profiles are not secured accounts. Do not enter real private or
  sensitive information.
- **데모 초기화** clears the demo records and locally stored photos in this
  browser.

The main calendar supports independent personal, friend, and group filters.
Personal schedules, visibility levels, group invitations, group schedules,
date notes, and date photos are available as local demo features. The friends
and groups pages include monthly calendars with selected-day schedule lists,
preloaded with a sample friend and group.

The interface follows the desktop app's scrapbook-style theme: a warm framed
calendar board, month-specific seasonal colors and illustrations, and taped
memo cards.
