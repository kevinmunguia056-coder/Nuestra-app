
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AccessToken } from "livekit-server-sdk";

dotenv.config();

const app = express();
app.use(express.json());

const allowedOrigin = process.env.FRONTEND_URL;

app.use(cors({
  origin: allowedOrigin || false
}));

app.get("/", (req, res) => {
  res.json({ status: "NEXOS LIVE backend activo" });
});

app.post("/api/live/token", async (req, res) => {
  try {
    const { roomName, participantName } = req.body || {};

    if (!roomName || !participantName) {
      return res.status(400).json({
        error: "Faltan el nombre de la sala o del participante"
      });
    }

    if (
      !process.env.LIVEKIT_URL ||
      !process.env.LIVEKIT_API_KEY ||
      !process.env.LIVEKIT_API_SECRET
    ) {
      return res.status(500).json({
        error: "Servidor sin configurar"
      });
    }

    const token = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      { identity: String(participantName) }
    );

    token.addGrant({
      roomJoin: true,
      room: String(roomName),
      canPublish: true,
      canSubscribe: true
    });

    const jwt = await token.toJwt();

    res.json({
      serverUrl: process.env.LIVEKIT_URL,
      token: jwt
    });
  } catch (error) {
    console.error("Error generando token:", error);
    res.status(500).json({
      error: "No se pudo generar el acceso a LIVE"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NEXOS LIVE backend escuchando en puerto ${PORT}`);
});
