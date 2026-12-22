import { preLocalizeObject } from "../../helpers/localization.mjs";

export default {
  // no sort
  levels: {
    0: { label: "TERIOCK.SOCIAL_STATUS.0" },
    1: { label: "TERIOCK.SOCIAL_STATUS.1" },
    2: { label: "TERIOCK.SOCIAL_STATUS.2" },
    3: { label: "TERIOCK.SOCIAL_STATUS.3" },
    4: { label: "TERIOCK.SOCIAL_STATUS.4" },
    5: { label: "TERIOCK.SOCIAL_STATUS.5" },
    6: { label: "TERIOCK.SOCIAL_STATUS.6" },
    7: { label: "TERIOCK.SOCIAL_STATUS.7" },
    8: { label: "TERIOCK.SOCIAL_STATUS.8" },
    9: { label: "TERIOCK.SOCIAL_STATUS.9" },
    10: { label: "TERIOCK.SOCIAL_STATUS.10" },
  },
};

preLocalizeObject("CONFIG.socialStatus.levels", { keys: ["label"] });
