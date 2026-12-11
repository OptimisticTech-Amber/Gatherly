import prisma from "../config/database.js";

// get the landing page only the event belongs to the this oragnization
// we will use this function in multiple functions to ensure that the landing page belongs to the organization

export const findOwnedLandingPage = async (organizationId, eventId) => {
  const LandingPage = await prisma.landingPage.findFirst({
    where: {
      eventId,
      event: {
        organizationId,
      },
    },
    include: {
      sections: {
        orderBy: {
          position: "asc",
        },
      },
    },
  });

  if (!LandingPage) {
    throw new Error(
      "Landing page not found or does not belong to the organization",
    );
  }
  return LandingPage;
};

// get the Landing page

export const getlandingPage = async (eventId, organizationId) => {
  return await findOwnedLandingPage(organizationId, eventId);
};

// update the landing page settings

export const updateLandingPage = async (organizationId, eventId, data) => {
  const page = await findOwnedLandingPage(organizationId, eventId);

  return await prisma.landingPage.update({
    where: {
      id: page.id,
    },
    data,
    include: {
      sections: {
        orderBy: {
          position: "asc",
        },
      },
    },
  });
};

// create a new section for the landing page

export const createSection = async (organizationId, eventId, data) => {
  const page = await findOwnedLandingPage(organizationId, eventId);
  const createdSection = await prisma.pageSection.create({
    data: {
      landingPageId: page.id,
      type: data.type,
      title: data.title,
      content: data.content,
      position: data.position,
      isVisible: data.isVisible ?? true,
    },
  });
  return createdSection;
};

// Update the section of the landing page
export const updateSection = async (
  organizationId,
  eventId,
  sectionId,
  data,
) => {
  const page = await findOwnedLandingPage(organizationId, eventId);

  const section = await prisma.pageSection.findFirst({
    where: {
      id: sectionId,
      landingPageId: page.id,
    },
  });
  if (!section) {
    throw new Error("Section not found or does not belong to the organization");
  }
  return await prisma.pageSection.update({
    where: {
      id: sectionId,
    },
    data,
  });
};

// delete the section of the landing page

export const deleteSection = async (organizationId, eventId, sectionId) => {
  const page = await findOwnedLandingPage(organizationId, eventId);

  const result = await prisma.pageSection.deleteMany({
    where: {
      id: sectionId,
      landingPageId: page.id,
    },
  });

  if (result.count === 0) {
    throw new Error("Section not found or does not belong to the organization");
  }
  return true;
};

// Reorder Section of the landing page

export const reorderSections = async (organizationId, eventId, sections) => {
  const page = await findOwnedLandingPage(organizationId, eventId);

  const existingSections = await prisma.pageSection.findMany({
    where: {
      landingPageId: page.id,
    },
    select: {
      id: true,
    },
  });

  const existingIds = existingSections.map((section) => section.id);

  const providedIds = sections.map((section) => section.id);
  // check if all provided ids exist in the existing sections
  // duplicate ids are not allowed in the provided ids

  if (
    new Set(providedIds).size !== providedIds.length &&
    providedIds.some((id) => !existingIds.includes(id))
  ) {
    throw new Error("Invalid section IDs provided");
  }

  await prisma.$transaction(
    sections.map((section) =>
      prisma.pageSection.update({
        where: {
          id: section.id,
        },
        data: {
          position: section.position,
        },
      }),
    ),
  );

  return getlandingPage(eventId, organizationId);
};


// here i have created a function called findOwnedLandingPage that is used to find or check that the landing page belongs to the oragnization and the event to prevent the user to make changes to the landing page of other organizations or events. This function is used in all the other functions to ensure that the landing page belongs to the organization and event before making any changes.