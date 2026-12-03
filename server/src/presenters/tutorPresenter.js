const parseJsonArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const toPlainTutor = (tutor) => (typeof tutor.get === 'function' ? tutor.get({ plain: true }) : tutor);

const presentTutorSearchCard = (tutor) => {
  const plain = toPlainTutor(tutor);
  return {
    id: plain.id,
    userId: plain.userId,
    name: plain.user?.name || 'Tutor',
    profilePicture: plain.user?.profileImage || null,
    headline: plain.headline || 'Dedicated Educator',
    bio: plain.bio || '',
    qualifications: plain.qualifications || '',
    degree: plain.degree || '',
    university: plain.university || '',
    experienceYears: plain.experienceYears || 0,
    teachingMode: plain.teachingMode,
    city: plain.city || '',
    area: plain.area || '',
    hourlyRate: Number(plain.hourlyRate) || 0,
    monthlyRate: Number(plain.monthlyRate) || 0,
    languages: parseJsonArray(plain.languages),
    rating: Number(plain.rating) || 0,
    reviewsCount: Number(plain.reviewsCount) || 0,
    totalStudentsTaught: plain.totalStudentsTaught || 0,
    verificationStatus: plain.verificationStatus,
    isVerified: plain.verificationStatus === 'verified',
    isAvailable: plain.isAvailable,
    subjects: (plain.subjects || []).map((subject) => ({
      id: subject.id,
      subjectName: subject.subjectName,
      gradeLevels: parseJsonArray(subject.gradeLevels),
      hourlyRate: subject.hourlyRate ? Number(subject.hourlyRate) : Number(plain.hourlyRate)
    })),
    availabilitiesCount: (plain.availabilities || []).length
  };
};

const presentTutorProfile = (tutor) => {
  const plain = toPlainTutor(tutor);
  const { availabilitiesCount, ...profileCard } = presentTutorSearchCard(plain);
  return {
    ...profileCard,
    headline: plain.headline || 'Dedicated Educator',
    teachingExperience: plain.teachingExperience || '',
    demoVideoUrl: plain.demoVideoUrl || '',
    socialLinks: plain.socialLinks || {},
    rating: plain.reviewsCount ? Number(plain.rating) : 0,
    reviewsCount: plain.reviewsCount || 0,
    subjects: (plain.subjects || []).map((subject) => ({
      id: subject.id,
      subjectName: subject.subjectName,
      gradeLevels: parseJsonArray(subject.gradeLevels),
      hourlyRate: subject.hourlyRate ? Number(subject.hourlyRate) : Number(plain.hourlyRate),
      description: subject.description || ''
    })),
    availabilities: (plain.availabilities || []).map((availability) => ({
      id: availability.id,
      dayOfWeek: availability.dayOfWeek,
      startTime: availability.startTime,
      endTime: availability.endTime,
      mode: availability.mode
    })),
    reviews: (plain.reviews || []).map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
      isVerifiedPurchase: review.isVerifiedPurchase,
      reviewer: {
        id: review.reviewer?.id,
        name: review.reviewer?.name || 'Learner',
        role: review.reviewer?.role || review.reviewerRole,
        profilePicture: review.reviewer?.profileImage || null
      }
    }))
  };
};

const presentTutorComparison = (tutor) => {
  const plain = toPlainTutor(tutor);
  return {
    ...presentTutorSearchCard(plain),
    headline: plain.headline || '',
    subjects: (plain.subjects || []).map((subject) => subject.subjectName),
    subjectDetails: (plain.subjects || []).map((subject) => ({
      subjectName: subject.subjectName,
      gradeLevels: parseJsonArray(subject.gradeLevels)
    }))
  };
};

module.exports = { presentTutorSearchCard, presentTutorProfile, presentTutorComparison };
