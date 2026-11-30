# BlockForge 3D Collaborative

Realtime collaborative level editor/game based on the supplied `blockforge3d_v5.html`.

The editor and play mode can be used at the same time by different users. A player in **Play** can move, push or drag physics objects while another user stays in **Editor** and sees the live object transforms. Editor changes are applied to an active play session as well.

The realtime layer synchronizes the scene, editor operations, player state, camera/editor state, physics positions/velocities/quaternions, dragged-object state, mechanisms, triggers, visibility, coins, health, timers, wins, player presence and chat. The server keeps the latest scene and the latest runtime snapshot for each connected player and sends them to newly connected clients.

## Deploy on Render

Create a **Web Service** from this folder/repository. Render detects `render.yaml`; alternatively use build command `npm install` and start command `npm start`. The browser connects to `/ws` automatically.

## GitHub

Upload all files in this folder to a repository. The service is intentionally stateless: the latest scene is held in server memory and resets when the service restarts. Use the in-game `HTML` export button to save a persistent level snapshot.

## Local

```bash
npm install
npm start
# open http://localhost:10000
```

Free Render instances may sleep; this package reconnects automatically. For very large maps or dozens of players, use a paid/persistent service and a database/authoritative physics server.
