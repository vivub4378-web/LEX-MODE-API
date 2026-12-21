

const admin = require("firebase-admin");

if (!admin.apps.length) {
  const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT
  );

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ status: "METHOD_NOT_ALLOWED" })
    };
  }

  try {
    const { key } = JSON.parse(event.body || "{}");

    if (!key) {
      return {
        statusCode: 400,
        body: JSON.stringify({ status: "INVALID" })
      };
    }

    const doc = await db.collection("licenses").doc(key.trim()).get();

    if (!doc.exists) {
      return {
        statusCode: 200,
        body: JSON.stringify({ status: "INVALID" })
      };
    }

    const data = doc.data();

    if (data.enabled !== true) {
      return {
        statusCode: 200,
        body: JSON.stringify({ status: "DISABLED" })
      };
    }

    const expiry = new Date(data.expiresAt).getTime();

    if (!expiry || expiry <= Date.now()) {
      return {
        statusCode: 200,
        body: JSON.stringify({ status: "EXPIRED" })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ status: "VALID" })
    };

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ status: "ERROR" })
    };
  }
};
