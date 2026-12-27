# STRIDEX

The home experience is in app/showcase.jsx. The runner tools are in app/fitness.jsx. See PHOTOS.txt for the source of each numbered image. The map is rendered locally from Natural Earth via world-atlas 110m. Route names, distances and their illustrative photographs are examples. The creator links use Instagram rvhlyn, GitHub and LinkedIn rahvxne, and a direct email link. See START-HERE.txt for installation and standalone deployment.

## Product images

The bands array contains the three designs, with one path per colour. A null value denotes an absent photograph. The white Arc is partly occluded in the original. ProductRenderer accepts image mode today. To add a model later, pass mode="3d", a model URL and a viewer component that accepts src and cameraControls. The scroll wrapper and selection states remain outside that component. No models are included.

## Runner profiles

The private host supplies the signed-in owner ID. In standalone mode the Worker ignores host identity headers and uses the D1 runner login. Individual runner logins are scoped to that owner. Each runner has one active login and a recovery key displayed once at signup and replaced on reset. Accounts are stored in D1. Simultaneous conflicting saves are rejected. The guest dashboard is an in-memory example. Sign up before starting a real session. The timer runs while the app stays open. Save a session before closing or refreshing the page. Distance, step count, calories, and food values are entered by the runner. Active GPS and device synchronization are not connected.

Use Node 22.13 or newer. Follow README.md for the Vinext runtime and database migration workflow. Run node scripts/test-runner.mjs for in-memory account tests. For a standalone local preview the development server uses an isolated development identity.
