import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  User, 
  Briefcase, 
  GraduationCap, 
  Award,
  Plus,
  Trash2,
  Save,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/api";

interface WorkExperience {
  title: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  description: string;
  is_current: boolean;
}

interface Education {
  degree: string;
  institution: string;
  location: string;
  start_date: string;
  end_date: string;
  gpa: string;
}

interface Certification {
  name: string;
  issuer: string;
  date: string;
  credential_id: string;
  url: string;
}

interface Project {
  name: string;
  description: string;
  technologies: string;
  url: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}

interface ExtraActivity {
  title: string;
  organization: string;
  description: string;
  date: string;
}

interface Leadership {
  title: string;
  organization: string;
  description: string;
  date: string;
}

const MasterProfile = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Personal Information
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");

  // Contact Details
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [summary, setSummary] = useState("");

  // Work Experience
  const [workExperience, setWorkExperience] = useState<WorkExperience[]>([]);

  // Education
  const [education, setEducation] = useState<Education[]>([]);

  // Skills
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  // Certifications
  const [certifications, setCertifications] = useState<Certification[]>([]);

  // Projects
  const [projects, setProjects] = useState<Project[]>([]);

  // Extra Activities
  const [extraActivities, setExtraActivities] = useState<ExtraActivity[]>([]);

  // Leadership
  const [leadership, setLeadership] = useState<Leadership[]>([]);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const response = await api.get("/profile/me");
      const data = response.data || response;
      
      setFirstName(data.first_name || "");
      setLastName(data.last_name || "");
      setEmail(data.email || "");
      setDateOfBirth(data.date_of_birth || "");
      setPhone(data.phone || "");
      setLocation(data.location || "");
      setLinkedin(data.linkedin || "");
      setGithub(data.github || "");
      setPortfolio(data.portfolio || "");
      setSummary(data.summary || "");
      setWorkExperience(data.work_experience || []);
      setEducation(data.education || []);
      setSkills(data.skills || []);
      setCertifications(data.certifications || []);
      setProjects(data.projects || []);
      setExtraActivities(data.extra_activities || []);
      setLeadership(data.leadership || []);
    } catch (error: any) {
      console.error("Profile load error:", error);
      toast({
        title: "Error Loading Profile",
        description: error.detail || error.message || "Failed to load profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/profile/me", {
        first_name: firstName,
        last_name: lastName,
        email: email,
        date_of_birth: dateOfBirth,
        phone,
        location,
        linkedin,
        github,
        portfolio,
        summary,
        work_experience: workExperience,
        education,
        skills,
        certifications,
        projects,
        extra_activities: extraActivities,
        leadership,
      });
      
      toast({
        title: "Success",
        description: "Profile saved successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to save profile",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Work Experience Functions
  const addWorkExperience = () => {
    setWorkExperience([...workExperience, {
      title: "",
      company: "",
      location: "",
      start_date: "",
      end_date: "",
      description: "",
      is_current: false,
    }]);
  };

  const updateWorkExperience = (index: number, field: keyof WorkExperience, value: any) => {
    const updated = [...workExperience];
    updated[index] = { ...updated[index], [field]: value };
    setWorkExperience(updated);
  };

  const removeWorkExperience = (index: number) => {
    setWorkExperience(workExperience.filter((_, i) => i !== index));
  };

  // Education Functions
  const addEducation = () => {
    setEducation([...education, {
      degree: "",
      institution: "",
      location: "",
      start_date: "",
      end_date: "",
      gpa: "",
    }]);
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const updated = [...education];
    updated[index] = { ...updated[index], [field]: value };
    setEducation(updated);
  };

  const removeEducation = (index: number) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  // Skills Functions
  const addSkill = () => {
    if (skillInput.trim()) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  // Certification Functions
  const addCertification = () => {
    setCertifications([...certifications, {
      name: "",
      issuer: "",
      date: "",
      credential_id: "",
      url: "",
    }]);
  };

  const updateCertification = (index: number, field: keyof Certification, value: string) => {
    const updated = [...certifications];
    updated[index] = { ...updated[index], [field]: value };
    setCertifications(updated);
  };

  const removeCertification = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  // Project Functions
  const addProject = () => {
    setProjects([...projects, {
      name: "",
      description: "",
      technologies: "",
      url: "",
      start_date: "",
      end_date: "",
      is_current: false,
    }]);
  };

  const updateProject = (index: number, field: keyof Project, value: any) => {
    const updated = [...projects];
    updated[index] = { ...updated[index], [field]: value };
    setProjects(updated);
  };

  const removeProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Master Profile</h1>
            <p className="text-muted-foreground mt-1">
              Build your comprehensive profile for AI-powered resumes
            </p>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Profile
              </>
            )}
          </Button>
        </div>

        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john.doe@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of Birth</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Contact Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA"
                />
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <Input
                  id="linkedin"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="linkedin.com/in/username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="github">GitHub</Label>
                <Input
                  id="github"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="github.com/username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="portfolio">Portfolio</Label>
                <Input
                  id="portfolio"
                  value={portfolio}
                  onChange={(e) => setPortfolio(e.target.value)}
                  placeholder="yourwebsite.com"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="summary">Professional Summary</Label>
              <Textarea
                id="summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief overview of your professional background..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Work Experience */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Work Experience
              </CardTitle>
              <Button onClick={addWorkExperience} size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Experience
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {workExperience.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No work experience added yet. Click "Add Experience" to get started.
              </p>
            ) : (
              workExperience.map((exp, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Experience #{index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeWorkExperience(index)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Job Title</Label>
                      <Input
                        value={exp.title}
                        onChange={(e) => updateWorkExperience(index, "title", e.target.value)}
                        placeholder="Senior Software Engineer"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Company</Label>
                      <Input
                        value={exp.company}
                        onChange={(e) => updateWorkExperience(index, "company", e.target.value)}
                        placeholder="Tech Corp"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input
                      value={exp.location}
                      onChange={(e) => updateWorkExperience(index, "location", e.target.value)}
                      placeholder="San Francisco, CA"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input
                        type="month"
                        value={exp.start_date}
                        onChange={(e) => updateWorkExperience(index, "start_date", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input
                        type="month"
                        value={exp.end_date}
                        onChange={(e) => updateWorkExperience(index, "end_date", e.target.value)}
                        disabled={exp.is_current}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`current-${index}`}
                      checked={exp.is_current}
                      onChange={(e) => updateWorkExperience(index, "is_current", e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor={`current-${index}`} className="cursor-pointer">
                      I currently work here
                    </Label>
                  </div>
                  <div className="space-y-2">
                    <Label>Description & Achievements</Label>
                    <Textarea
                      value={exp.description}
                      onChange={(e) => updateWorkExperience(index, "description", e.target.value)}
                      placeholder="• Led team of 5 engineers&#10;• Increased performance by 40%"
                      rows={4}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Education */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Education
              </CardTitle>
              <Button onClick={addEducation} size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Education
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {education.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No education added yet. Click "Add Education" to get started.
              </p>
            ) : (
              education.map((edu, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Education #{index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeEducation(index)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label>Degree</Label>
                    <Input
                      value={edu.degree}
                      onChange={(e) => updateEducation(index, "degree", e.target.value)}
                      placeholder="Bachelor of Science in Computer Science"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Institution</Label>
                      <Input
                        value={edu.institution}
                        onChange={(e) => updateEducation(index, "institution", e.target.value)}
                        placeholder="Stanford University"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input
                        value={edu.location}
                        onChange={(e) => updateEducation(index, "location", e.target.value)}
                        placeholder="Stanford, CA"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input
                        type="month"
                        value={edu.start_date}
                        onChange={(e) => updateEducation(index, "start_date", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input
                        type="month"
                        value={edu.end_date}
                        onChange={(e) => updateEducation(index, "end_date", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>GPA (Optional)</Label>
                      <Input
                        value={edu.gpa}
                        onChange={(e) => updateEducation(index, "gpa", e.target.value)}
                        placeholder="3.8/4.0"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              Skills
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addSkill()}
                placeholder="Add a skill (e.g., React, Python, AWS)"
              />
              <Button onClick={addSkill}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                >
                  {skill}
                  <button
                    onClick={() => removeSkill(index)}
                    className="hover:text-destructive"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            {skills.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No skills added yet. Add your skills above.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Certifications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Certifications
              </CardTitle>
              <Button onClick={addCertification} size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Certification
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {certifications.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No certifications added yet. Click "Add Certification" to get started.
              </p>
            ) : (
              certifications.map((cert, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Certification #{index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCertification(index)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Certification Name</Label>
                      <Input
                        value={cert.name}
                        onChange={(e) => updateCertification(index, "name", e.target.value)}
                        placeholder="AWS Solutions Architect"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Issuing Organization</Label>
                      <Input
                        value={cert.issuer}
                        onChange={(e) => updateCertification(index, "issuer", e.target.value)}
                        placeholder="Amazon Web Services"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Issue Date</Label>
                      <Input
                        type="month"
                        value={cert.date}
                        onChange={(e) => updateCertification(index, "date", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Credential ID</Label>
                      <Input
                        value={cert.credential_id}
                        onChange={(e) => updateCertification(index, "credential_id", e.target.value)}
                        placeholder="ABC123XYZ"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>URL</Label>
                      <Input
                        value={cert.url}
                        onChange={(e) => updateCertification(index, "url", e.target.value)}
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Projects */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Projects
              </CardTitle>
              <Button onClick={addProject} size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Project
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No projects added yet. Click "Add Project" to get started.
              </p>
            ) : (
              projects.map((project, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Project #{index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeProject(index)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label>Project Name</Label>
                    <Input
                      value={project.name}
                      onChange={(e) => updateProject(index, "name", e.target.value)}
                      placeholder="E-commerce Platform"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={project.description}
                      onChange={(e) => updateProject(index, "description", e.target.value)}
                      placeholder="Built a full-stack e-commerce platform with payment integration..."
                      rows={3}
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Technologies Used</Label>
                      <Input
                        value={project.technologies}
                        onChange={(e) => updateProject(index, "technologies", e.target.value)}
                        placeholder="React, Node.js, MongoDB"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Project URL</Label>
                      <Input
                        value={project.url}
                        onChange={(e) => updateProject(index, "url", e.target.value)}
                        placeholder="https://github.com/username/project"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input
                        type="month"
                        value={project.start_date}
                        onChange={(e) => updateProject(index, "start_date", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input
                        type="month"
                        value={project.end_date}
                        onChange={(e) => updateProject(index, "end_date", e.target.value)}
                        disabled={project.is_current}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`project-current-${index}`}
                      checked={project.is_current}
                      onChange={(e) => updateProject(index, "is_current", e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor={`project-current-${index}`} className="cursor-pointer">
                      Currently working on this project
                    </Label>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Extra-Curricular Activities */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Extra-Curricular Activities
              </CardTitle>
              <Button onClick={() => setExtraActivities([...extraActivities, { title: "", organization: "", description: "", date: "" }])} size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Activity
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {extraActivities.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No activities added yet. Click "Add Activity" to get started.
              </p>
            ) : (
              extraActivities.map((activity, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Activity #{index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setExtraActivities(extraActivities.filter((_, i) => i !== index))}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Title/Role</Label>
                      <Input
                        value={activity.title}
                        onChange={(e) => {
                          const updated = [...extraActivities];
                          updated[index] = { ...updated[index], title: e.target.value };
                          setExtraActivities(updated);
                        }}
                        placeholder="Volunteer Coordinator"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Organization</Label>
                      <Input
                        value={activity.organization}
                        onChange={(e) => {
                          const updated = [...extraActivities];
                          updated[index] = { ...updated[index], organization: e.target.value };
                          setExtraActivities(updated);
                        }}
                        placeholder="Local Community Center"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={activity.description}
                        onChange={(e) => {
                          const updated = [...extraActivities];
                          updated[index] = { ...updated[index], description: e.target.value };
                          setExtraActivities(updated);
                        }}
                        placeholder="Organized weekly events for 50+ participants..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date/Period</Label>
                      <Input
                        value={activity.date}
                        onChange={(e) => {
                          const updated = [...extraActivities];
                          updated[index] = { ...updated[index], date: e.target.value };
                          setExtraActivities(updated);
                        }}
                        placeholder="2022 - Present"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Leadership */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Leadership Experience
              </CardTitle>
              <Button onClick={() => setLeadership([...leadership, { title: "", organization: "", description: "", date: "" }])} size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Leadership
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {leadership.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No leadership experience added yet. Click "Add Leadership" to get started.
              </p>
            ) : (
              leadership.map((lead, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Leadership #{index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setLeadership(leadership.filter((_, i) => i !== index))}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Title/Position</Label>
                      <Input
                        value={lead.title}
                        onChange={(e) => {
                          const updated = [...leadership];
                          updated[index] = { ...updated[index], title: e.target.value };
                          setLeadership(updated);
                        }}
                        placeholder="President, Tech Club"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Organization</Label>
                      <Input
                        value={lead.organization}
                        onChange={(e) => {
                          const updated = [...leadership];
                          updated[index] = { ...updated[index], organization: e.target.value };
                          setLeadership(updated);
                        }}
                        placeholder="University Tech Club"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={lead.description}
                        onChange={(e) => {
                          const updated = [...leadership];
                          updated[index] = { ...updated[index], description: e.target.value };
                          setLeadership(updated);
                        }}
                        placeholder="Led a team of 20 members, organized hackathons..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date/Period</Label>
                      <Input
                        value={lead.date}
                        onChange={(e) => {
                          const updated = [...leadership];
                          updated[index] = { ...updated[index], date: e.target.value };
                          setLeadership(updated);
                        }}
                        placeholder="2021 - 2023"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving} size="lg">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Profile
              </>
            )}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MasterProfile;
