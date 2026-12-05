import { DataFieldOptions } from "@common/data/_types.mjs";

import BaseUnitModel from "../../models/unit-models/base-unit-model/base-unit-model.mjs";

declare module "./unit-field.mjs" {
  export default interface UnitField extends Teriock.Fields._UnitFieldOptions {
    model: typeof BaseUnitModel;
    options: DataFieldOptions & Teriock.Fields._UnitFieldOptions;
  }
}

export {};
