import {
    createField,
    deleteField,
    getFields,
    reorderFields,
    updateField,
} from "./registeration_field_services.js"
import {
  createFieldSchema,
  updateFieldSchema,
  reorderFieldsSchema,
} from "./registeration_field_validation.js";

export const getFieldsController = async (req, res) => {
  const fields = await getFields(
    req.user.organizationId,
    req.params.eventId
  );

  return res.status(200).json({
    success: true,
    data: fields,
  });
}

export const createFieldController = async (req, res) => {
  const validation = createFieldSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten(),
    });
  }

  const field = await createField(
    req.user.organizationId,
    req.params.eventId,
    validation.data
  );

  return res.status(201).json({
    success: true,
    message: "Registration field created successfully",
    data: field,
  });
}

export const updateFieldController = async (req, res) => {
  const validation = updateFieldSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten(),
    });
  }

  const field = await updateField(
    req.user.organizationId,
    req.params.eventId,
    req.params.fieldId,
    validation.data
  );

  return res.status(200).json({
    success: true,
    message: "Registration field updated successfully",
    data: field,
  });
}

export const deleteFieldController = async (req, res) => {
  await deleteField(
    req.user.organizationId,
    req.params.eventId,
    req.params.fieldId
  );

  return res.status(200).json({
    success: true,
    message: "Registration field removed successfully",
  });
}

export const reorderFieldsController = async (req, res) => {
  const validation = reorderFieldsSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten(),
    });
  }

  const fields = await reorderFields(
    req.user.organizationId,
    req.params.eventId,
    validation.data.fields
  );

  return res.status(200).json({
    success: true,
    message: "Registration fields reordered successfully",
    data: fields,
  });
}