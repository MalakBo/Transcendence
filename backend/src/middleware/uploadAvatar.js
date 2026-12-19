import { ORGANIZER_UPLOAD_DIR } from "../config/storage.js";
import createImageUpload from "./imageUpload.js";

const uploadAvatar = createImageUpload(ORGANIZER_UPLOAD_DIR);

export default uploadAvatar;
