import {
    getlandingPage,
    updateLandingPage,
    createSection,
    updateSection,
    deleteSection,
    reorderSections,
} from "./landing_page_services.js";

import {
    updateLandingPageSchema,
    createSectionSchema,
    updateSectionSchema,
    reorderSectionsSchema,
} from "./landing_page_validation.js";

const sendValidationError = (res,validation)=>{
    return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: validation.errors.flatten(),
    });
}

// get the landing page of the event
export const getLandingPageController = async (req,res)=>{
    const page = await getlandingPage(req.params.eventId, req.user.organizationId);

    if(!page){
        return res.status(404).json({
            success: false,
            message: "Landing page not found",
        });
    }

    return res.status(200).json({
        success: true,
        message: "Landing page fetched successfully",
        data: page,
    });
}

// Update the landing page settings 

export const updateLandingPageController = async (req,res)=>{

    const validation = updateLandingPageSchema.safeParse(req.body);
    if(!validation.success){
        return sendValidationError(res,validation);
    }

    const page = await updateLandingPage(req.user.organizationId, req.params.eventId, validation.data);

    return res.status(200).json({
        success: true,
        message: "Landing page updated successfully",
        data: page,
    });
}

// Create a new section for the landing page

export const createSectionController = async (req,res)=>{
    const validation = createSectionSchema.safeParse(req.body);
    if(!validation.success){
        return sendValidationError(res,validation);
    }

    const section = await createSection(req.user.organizationId, req.params.eventId, validation.data);

    return res.status(201).json({
        success: true,
        message: "Section created successfully",
        data: section,
    });
}

export const updateSectionController = async(req,res)=>{
    const validation = updateSectionSchema.safeParse(req.body);
    if(!validation.success){
        return sendValidationError(res,validation);
    }

    const updatedSection = await updateSection(req.user.organizationId, req.params.eventId, req.params.sectionId, validation.data);

    return res.status(200).json({
        success: true,
        message: "Section updated successfully",
        data: updatedSection,
    });
}


// DELETE SECTION
export async function deleteSectionController(req, res) {
  await deleteSection(
    req.user.organizationId,
    req.params.eventId,
    req.params.sectionId
  );

  return res.status(200).json({
    success: true,
    message: "Section deleted successfully",
  });
}

// REORDER SECTIONS
export async function reorderSectionsController(req, res) {
  const validation = reorderSectionsSchema.safeParse(req.body);

  if (!validation.success) {
    return sendValidationError(res, validation);
  }

  const page = await reorderSections(
    req.user.organizationId,
    req.params.eventId,
    validation.data.sections
  );

  return res.status(200).json({
    success: true,
    message: "Sections reordered successfully",
    data: { page },
  });
}