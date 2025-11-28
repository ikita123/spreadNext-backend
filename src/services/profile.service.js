import Profile from "../models/profile.model.js";
import User from "../models/user.model.js";
import { MSG } from "../constants/messages.js";

export const createOrUpdateProfile = async (userId, profileData) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return {
        success: false,
        message: "User not found",
      };
    }

    const personalInfo = profileData.personalInfo || {};
    if (!personalInfo.firstName && user.firstName) {
      personalInfo.firstName = user.firstName;
    }
    if (!personalInfo.lastName && user.lastName) {
      personalInfo.lastName = user.lastName;
    }
    if (!personalInfo.email && user.email) {
      personalInfo.email = user.email;
    }

    const updatedProfileData = {
      ...profileData,
      personalInfo: {
        ...personalInfo,
        firstName: personalInfo.firstName || user.firstName,
        lastName: personalInfo.lastName || user.lastName,
        email: personalInfo.email || user.email,
      },
    };

    let profile = await Profile.findOne({ userId });

    if (profile) {
      profile = await Profile.findOneAndUpdate(
        { userId },
        { 
          ...updatedProfileData,
          lastUpdated: new Date()
        },
        { new: true, runValidators: true }
      );
      return {
        success: true,
        message: "Profile updated successfully",
        data: profile,
      };
    } else {
      profile = await Profile.create({
        userId,
        ...updatedProfileData,
        lastUpdated: new Date(),
      });
      return {
        success: true,
        message: "Profile created successfully",
        data: profile,
      };
    }
  } catch (error) {
    console.error("Profile service error:", error);
    return {
      success: false,
      message: error.message || "Failed to save profile",
    };
  }
};

export const getProfileByUserId = async (userId) => {
  try {
    const profile = await Profile.findOne({ userId }).populate("userId", "userName email firstName lastName");
    
    if (!profile) {
      return {
        success: false,
        message: "Profile not found",
      };
    }

    return {
      success: true,
      message: "Profile retrieved successfully",
      data: profile,
    };
  } catch (error) {
    console.error("Get profile error:", error);
    return {
      success: false,
      message: error.message || "Failed to retrieve profile",
    };
  }
};

export const getProfileByUsername = async (username) => {
  try {
    const user = await User.findOne({ userName: username });
    
    if (!user) {
      return {
        success: false,
        message: "User not found",
      };
    }

    const profile = await Profile.findOne({ userId: user._id }).populate("userId", "userName email firstName lastName");
    
    if (!profile) {
      return {
        success: false,
        message: "Profile not found",
      };
    }

    return {
      success: true,
      message: "Profile retrieved successfully",
      data: profile,
    };
  } catch (error) {
    console.error("Get profile by username error:", error);
    return {
      success: false,
      message: error.message || "Failed to retrieve profile",
    };
  }
};

export const updateProfileSection = async (userId, section, data) => {
  try {
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return {
        success: false,
        message: "Profile not found. Please create profile first.",
      };
    }

    profile[section] = data;
    profile.lastUpdated = new Date();
    await profile.save();

    return {
      success: true,
      message: `${section} updated successfully`,
      data: profile,
    };
  } catch (error) {
    console.error("Update profile section error:", error);
    return {
      success: false,
      message: error.message || "Failed to update profile section",
    };
  }
};

export const addItemToSection = async (userId, section, item) => {
  try {
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return {
        success: false,
        message: "Profile not found. Please create profile first.",
      };
    }

    const arraySections = [
      "socialLinks",
      "workExperience",
      "education",
      "projects",
      "skills",
      "interests",
      "languages",
      "certificates",
      "publications",
      "awardsAchievements",
    ];

    if (!arraySections.includes(section)) {
      return {
        success: false,
        message: `Invalid section: ${section}. Cannot add item to this section.`,
      };
    }

    profile[section].push(item);
    profile.lastUpdated = new Date();
    await profile.save();

    return {
      success: true,
      message: `Item added to ${section} successfully`,
      data: profile,
    };
  } catch (error) {
    console.error("Add item to section error:", error);
    return {
      success: false,
      message: error.message || "Failed to add item",
    };
  }
};

export const updateItemInSection = async (userId, section, itemId, updatedItem) => {
  try {
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return {
        success: false,
        message: "Profile not found. Please create profile first.",
      };
    }

    const arraySections = [
      "socialLinks",
      "workExperience",
      "education",
      "projects",
      "certificates",
      "publications",
      "awardsAchievements",
    ];

    if (!arraySections.includes(section)) {
      return {
        success: false,
        message: `Invalid section: ${section}. Cannot update item in this section.`,
      };
    }

    const itemIndex = profile[section].findIndex(
      (item) => item._id.toString() === itemId
    );

    if (itemIndex === -1) {
      return {
        success: false,
        message: "Item not found",
      };
    }

    profile[section][itemIndex] = { ...profile[section][itemIndex].toObject(), ...updatedItem };
    profile.lastUpdated = new Date();
    await profile.save();

    return {
      success: true,
      message: `Item updated in ${section} successfully`,
      data: profile,
    };
  } catch (error) {
    console.error("Update item in section error:", error);
    return {
      success: false,
      message: error.message || "Failed to update item",
    };
  }
};

export const deleteItemFromSection = async (userId, section, itemId) => {
  try {
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return {
        success: false,
        message: "Profile not found. Please create profile first.",
      };
    }

    const arraySections = [
      "socialLinks",
      "workExperience",
      "education",
      "projects",
      "certificates",
      "publications",
      "awardsAchievements",
    ];

    if (!arraySections.includes(section)) {
      return {
        success: false,
        message: `Invalid section: ${section}. Cannot delete item from this section.`,
      };
    }

    profile[section] = profile[section].filter(
      (item) => item._id.toString() !== itemId
    );
    profile.lastUpdated = new Date();
    await profile.save();

    return {
      success: true,
      message: `Item deleted from ${section} successfully`,
      data: profile,
    };
  } catch (error) {
    console.error("Delete item from section error:", error);
    return {
      success: false,
      message: error.message || "Failed to delete item",
    };
  }
};

export const updateArrayField = async (userId, field, items) => {
  try {
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return {
        success: false,
        message: "Profile not found. Please create profile first.",
      };
    }

    const arrayFields = ["skills", "interests", "languages"];

    if (!arrayFields.includes(field)) {
      return {
        success: false,
        message: `Invalid field: ${field}. Cannot update this field.`,
      };
    }

    profile[field] = items;
    profile.lastUpdated = new Date();
    await profile.save();

    return {
      success: true,
      message: `${field} updated successfully`,
      data: profile,
    };
  } catch (error) {
    console.error("Update array field error:", error);
    return {
      success: false,
      message: error.message || "Failed to update field",
    };
  }
};

export const deleteProfile = async (userId) => {
  try {
    const profile = await Profile.findOneAndDelete({ userId });

    if (!profile) {
      return {
        success: false,
        message: "Profile not found",
      };
    }

    return {
      success: true,
      message: "Profile deleted successfully",
    };
  } catch (error) {
    console.error("Delete profile error:", error);
    return {
      success: false,
      message: error.message || "Failed to delete profile",
    };
  }
};












