import type { NextApiRequest, NextApiResponse } from "next";
import formidable, { File } from "formidable";
import fs from "fs";
import Tesseract from "tesseract.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const form = formidable({
      multiples: false,
      keepExtensions: true,
    });

    const { files }: any = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        else resolve({ fields, files });
      });
    });

    console.log(files);

    if (!files) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const uploadedFile = files.receipt[0];

   console.log(uploadedFile);

    const imageBuffer = fs.readFileSync(uploadedFile.filepath);

    const result = await Tesseract.recognize(imageBuffer, "eng");

    return res.status(200).json({
      text: result.data.text,
      confidence: result.data.confidence,
    });
  } catch (error: any) {
    console.error("OCR Error:", error);
    return res
      .status(500)
      .json({ error: "Failed to process image", details: error.message });
  }
}
