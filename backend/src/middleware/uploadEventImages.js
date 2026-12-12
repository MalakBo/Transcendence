import { EVENT_UPLOAD_DIR } from "../config/storage.js";
import createImageUpload from "./imageUpload.js";

const uploadEventImages = createImageUpload(EVENT_UPLOAD_DIR);

export default uploadEventImages;
