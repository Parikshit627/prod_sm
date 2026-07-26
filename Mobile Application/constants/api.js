import * as FileSystem from "expo-file-system";
import { URL } from "./URL";
// Replace this with your local IP or backend domain
//const BASE_URL = "http://192.168.1.13:4001"; // <--- CHANGE THIS
export const api = {
  getUUID: async (fileObject) => {
    try {
      if (!fileObject || !fileObject.uri) {
        throw new Error("Invalid file object");
      }

      console.log("Reading file:", fileObject.uri);
      console.log("Reading file:", fileObject.name);
      console.log("Reading file:", fileObject.type);

      // Create a FormData object
      const formData = new FormData();
      formData.append("file", {
        uri: fileObject.uri,
        name: fileObject.name,
        type: fileObject.type,
      });

      const url = `${URL.BASE_URL}/apache/insertDocInDMS`;
      console.log("Calling API:", url);

      const response = await fetch(url, {
        method: "POST",
        body: formData, // Send FormData directly
        // Do NOT set Content-Type; the browser will set it automatically
      });

      console.log("Response:", response);
      console.log("Response Status:", response.status);
      console.log("Response Headers:", response.headers);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Upload failed. Status:", response.status);
        console.error("Server response:", errorText);
        return null;
      }

      const result = await response.json();
      console.log("Upload successful. UUID:", result?.uuid);
      return result;
    } catch (error) {
      console.error("Insert failed:", error);
      return null;
    }
  },
};
