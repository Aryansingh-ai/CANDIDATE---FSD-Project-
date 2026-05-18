function matchCandidates(candidates, job) {
  const required = job.requiredSkills || [];
  const minExp = job.minExperience || 0;

  return candidates
    .map((candidate) => {
      const matchedSkills = (candidate.skills || []).filter((s) => required.includes(s));
      const skillScore = required.length ? matchedSkills.length / required.length : 0;
      const experienceOk = (candidate.experience || 0) >= minExp;
      const matchScore = experienceOk ? skillScore : skillScore * 0.5; // penalize for lacking experience

      let group = 'Low';
      if (matchScore >= 0.8) group = 'High';
      else if (matchScore >= 0.5) group = 'Medium';

      return {
        ...candidate,
        matchedSkills,
        matchScore,
        experienceOk,
        group
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

module.exports = { matchCandidates };
