import { useState, useRef, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  Play,
  Square,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Send,
  User,
  Bot,
  AlertTriangle,
} from "lucide-react";

interface Message {
  role: "interviewer" | "candidate";
  content: string;
  timestamp: Date;
}

interface Feedback {
  overall_score?: number;
  strengths?: string[];
  areas_to_improve?: string[];
  communication_score?: number;
  technical_score?: number;
  confidence_score?: number;
  integrity_score?: number;
  warnings_issued?: number;
  recommendations?: string[];
  summary?: string;
}

type InterviewState = "setup" | "connecting" | "active" | "completed";

const WS_BASE_URL =
  import.meta.env.VITE_WS_URL || "ws://localhost:8000";

const InterviewPrep = () => {
  // Interview state
  const [interviewState, setInterviewState] =
    useState<InterviewState>("setup");
  const [jobDescription, setJobDescription] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [warningCount, setWarningCount] = useState(0);

  // Media state
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const screenRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const videoIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const { toast } = useToast();

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllMedia();
      closeWebSocket();
    };
  }, []);

  const stopAllMedia = () => {
    if (videoIntervalRef.current) {
      clearInterval(videoIntervalRef.current);
      videoIntervalRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    setCameraEnabled(false);
    setMicEnabled(false);
    setScreenSharing(false);
  };

  const closeWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };


  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: true,
      });

      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraEnabled(true);
      setMicEnabled(true);

      // Start sending video frames if WebSocket is connected
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        startVideoStreaming();
      }

      toast({
        title: "Camera Ready",
        description: "Your camera and microphone are now active",
      });
    } catch (error) {
      console.error("Camera error:", error);
      toast({
        title: "Camera Access Denied",
        description: "Please allow camera access for the interview",
        variant: "destructive",
      });
    }
  };

  const startVideoStreaming = () => {
    if (videoIntervalRef.current) return;

    // Create canvas for capturing frames
    if (!canvasRef.current) {
      canvasRef.current = document.createElement("canvas");
      canvasRef.current.width = 320;
      canvasRef.current.height = 240;
    }

    // Send video frames every 500ms
    videoIntervalRef.current = setInterval(() => {
      if (
        videoRef.current &&
        wsRef.current?.readyState === WebSocket.OPEN &&
        cameraEnabled
      ) {
        const ctx = canvasRef.current!.getContext("2d");
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, 320, 240);
          const dataUrl = canvasRef.current!.toDataURL("image/jpeg", 0.5);
          const base64 = dataUrl.split(",")[1];

          wsRef.current.send(
            JSON.stringify({
              type: "video",
              data: base64,
              mime_type: "image/jpeg",
            })
          );
        }
      }

      // Also send screen share if active
      if (
        screenRef.current &&
        wsRef.current?.readyState === WebSocket.OPEN &&
        screenSharing
      ) {
        const ctx = canvasRef.current!.getContext("2d");
        if (ctx) {
          ctx.drawImage(screenRef.current, 0, 0, 320, 240);
          const dataUrl = canvasRef.current!.toDataURL("image/jpeg", 0.5);
          const base64 = dataUrl.split(",")[1];

          wsRef.current.send(
            JSON.stringify({
              type: "screen",
              data: base64,
              mime_type: "image/jpeg",
            })
          );
        }
      }
    }, 500);
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraEnabled(false);
    setMicEnabled(false);
  };

  const toggleMic = () => {
    if (mediaStreamRef.current) {
      const audioTrack = mediaStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setMicEnabled(audioTrack.enabled);
      }
    }
  };

  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: "monitor" } as any,
        audio: false,
      });

      screenStreamRef.current = stream;
      if (screenRef.current) {
        screenRef.current.srcObject = stream;
      }
      setScreenSharing(true);

      stream.getVideoTracks()[0].onended = () => {
        stopScreenShare();
      };

      toast({
        title: "Screen Sharing Active",
        description: "Your screen is now being shared with the AI",
      });
    } catch (error) {
      console.error("Screen share error:", error);
    }
  };

  const stopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    if (screenRef.current) {
      screenRef.current.srcObject = null;
    }
    setScreenSharing(false);
  };

  const connectWebSocket = (sid: string) => {
    const wsUrl = `${WS_BASE_URL}/api/v1/interview/live/${sid}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("WebSocket connected");
      // Start the interview
      ws.send(JSON.stringify({ type: "start" }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleWebSocketMessage(data);
      } catch (e) {
        console.error("Failed to parse message:", e);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      toast({
        title: "Connection Error",
        description: "Failed to connect to interview service",
        variant: "destructive",
      });
    };

    ws.onclose = () => {
      console.log("WebSocket closed");
      if (interviewState === "active") {
        toast({
          title: "Disconnected",
          description: "Connection to interview service lost",
          variant: "destructive",
        });
      }
    };

    wsRef.current = ws;
  };

  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case "connected":
        console.log("Session connected:", data.session_id);
        break;

      case "started":
        setInterviewState("active");
        setIsLoading(false);
        // Start video streaming if camera is on
        if (cameraEnabled) {
          startVideoStreaming();
        }
        break;

      case "text":
        setMessages((prev) => [
          ...prev,
          {
            role: "interviewer",
            content: data.content,
            timestamp: new Date(),
          },
        ]);
        if (data.warning_count > warningCount) {
          setWarningCount(data.warning_count);
        }
        break;

      case "warning":
        setWarningCount(data.count);
        toast({
          title: "⚠️ Warning",
          description: data.message,
          variant: "destructive",
        });
        break;

      case "turn_complete":
        // AI finished speaking
        break;

      case "ended":
        setInterviewState("completed");
        setFeedback(data.feedback);
        stopAllMedia();
        break;

      case "error":
        toast({
          title: "Error",
          description: data.message,
          variant: "destructive",
        });
        break;
    }
  };


  const startInterview = async () => {
    if (!jobDescription.trim()) {
      toast({
        title: "Job Description Required",
        description: "Please paste a job description to start",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setInterviewState("connecting");

    try {
      const response = await api.post("/interview/start", {
        job_description: jobDescription,
      });

      setSessionId(response.session_id);
      connectWebSocket(response.session_id);
    } catch (error: any) {
      toast({
        title: "Failed to Start",
        description: error.detail || "Could not start the interview",
        variant: "destructive",
      });
      setInterviewState("setup");
      setIsLoading(false);
    }
  };

  const sendMessage = () => {
    if (!currentMessage.trim() || !wsRef.current) return;

    const msg = currentMessage.trim();
    setCurrentMessage("");

    // Add to local messages
    setMessages((prev) => [
      ...prev,
      { role: "candidate", content: msg, timestamp: new Date() },
    ]);

    // Send via WebSocket
    wsRef.current.send(JSON.stringify({ type: "text", content: msg }));
  };

  const endInterview = () => {
    if (wsRef.current) {
      wsRef.current.send(JSON.stringify({ type: "end" }));
    }
  };

  const resetInterview = () => {
    setInterviewState("setup");
    setSessionId(null);
    setMessages([]);
    setFeedback(null);
    setWarningCount(0);
    setJobDescription("");
    stopAllMedia();
    closeWebSocket();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Setup Screen
  if (interviewState === "setup") {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">AI Mock Interview</h1>
            <p className="text-muted-foreground">
              Live interview with AI using Gemini 2.5 Flash - Real-time video analysis
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Start Your Interview
              </CardTitle>
              <CardDescription>
                The AI will analyze your video and screen in real-time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="jd">Job Description</Label>
                <Textarea
                  id="jd"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the complete job description here..."
                  rows={10}
                  className="font-mono text-sm"
                />
              </div>

              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  Important Notes
                </h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-center gap-2">
                    <Video className="w-4 h-4" />
                    Camera will be analyzed for eye contact and behavior
                  </li>
                  <li className="flex items-center gap-2">
                    <Monitor className="w-4 h-4" />
                    Screen sharing will be monitored for cheating detection
                  </li>
                  <li className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Looking away or switching tabs may trigger warnings
                  </li>
                </ul>
              </div>

              <Button
                onClick={startInterview}
                disabled={isLoading || !jobDescription.trim()}
                className="w-full"
                size="lg"
                variant="hero"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Start Live Interview
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  // Connecting Screen
  if (interviewState === "connecting") {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Card className="w-96 text-center">
            <CardContent className="p-8">
              <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">Connecting to AI Interviewer</h2>
              <p className="text-muted-foreground">
                Setting up your live interview session...
              </p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }


  // Completed Screen
  if (interviewState === "completed" && feedback) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
          <div className="text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">Interview Complete!</h1>
            <p className="text-muted-foreground">Here's your performance feedback</p>
          </div>

          {/* Score Card */}
          <Card className="border-2 border-primary">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-6xl font-bold text-primary mb-2">
                  {feedback.overall_score || 7}/10
                </div>
                <p className="text-muted-foreground">Overall Score</p>
              </div>

              <div className="grid grid-cols-4 gap-4 mt-6">
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {feedback.communication_score || 7}/10
                  </div>
                  <p className="text-xs text-muted-foreground">Communication</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {feedback.technical_score || 7}/10
                  </div>
                  <p className="text-xs text-muted-foreground">Technical</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {feedback.confidence_score || 7}/10
                  </div>
                  <p className="text-xs text-muted-foreground">Confidence</p>
                </div>
                <div className="text-center">
                  <div
                    className={`text-2xl font-bold ${
                      (feedback.integrity_score || 10) < 7
                        ? "text-red-500"
                        : "text-green-500"
                    }`}
                  >
                    {feedback.integrity_score || 10}/10
                  </div>
                  <p className="text-xs text-muted-foreground">Integrity</p>
                </div>
              </div>

              {(feedback.warnings_issued || 0) > 0 && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-950 rounded-lg text-center">
                  <AlertTriangle className="w-5 h-5 text-red-500 inline mr-2" />
                  <span className="text-red-600 dark:text-red-400">
                    {feedback.warnings_issued} warning(s) issued during interview
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            {feedback.strengths && feedback.strengths.length > 0 && (
              <Card className="border-green-200 dark:border-green-800">
                <CardHeader>
                  <CardTitle className="text-green-600 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {feedback.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {feedback.areas_to_improve && feedback.areas_to_improve.length > 0 && (
              <Card className="border-orange-200 dark:border-orange-800">
                <CardHeader>
                  <CardTitle className="text-orange-600 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Areas to Improve
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {feedback.areas_to_improve.map((a, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {feedback.recommendations && feedback.recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {feedback.recommendations.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-primary font-bold">→</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {feedback.summary && (
            <Card className="bg-primary/5">
              <CardContent className="p-6">
                <p className="text-center italic">{feedback.summary}</p>
              </CardContent>
            </Card>
          )}

          <Button onClick={resetInterview} className="w-full" size="lg">
            <Play className="w-4 h-4 mr-2" />
            Start New Interview
          </Button>
        </div>
      </DashboardLayout>
    );
  }


  // Active Interview Screen
  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 h-[calc(100vh-4rem)] lg:h-screen flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Live Mock Interview
            </h1>
            <p className="text-sm text-muted-foreground">
              AI is analyzing your video and responses in real-time
            </p>
          </div>
          <div className="flex items-center gap-2">
            {warningCount > 0 && (
              <Badge variant="destructive" className="animate-pulse">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {warningCount} Warning{warningCount > 1 ? "s" : ""}
              </Badge>
            )}
            <Badge variant="outline" className="bg-green-50 dark:bg-green-950">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
              Live
            </Badge>
            <Button variant="destructive" size="sm" onClick={endInterview}>
              <Square className="w-4 h-4 mr-1" />
              End
            </Button>
          </div>
        </div>

        <div className="flex-1 grid lg:grid-cols-3 gap-4 min-h-0">
          {/* Video Panel */}
          <div className="lg:col-span-1 space-y-4">
            {/* Camera Feed */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="relative aspect-video bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${
                      !cameraEnabled ? "hidden" : ""
                    }`}
                  />
                  {!cameraEnabled && (
                    <div className="absolute inset-0 flex items-center justify-center bg-muted">
                      <div className="text-center">
                        <VideoOff className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Camera Off</p>
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 right-2 flex justify-center gap-2">
                    <Button
                      size="sm"
                      variant={cameraEnabled ? "secondary" : "default"}
                      onClick={cameraEnabled ? stopCamera : startCamera}
                    >
                      {cameraEnabled ? (
                        <VideoOff className="w-4 h-4" />
                      ) : (
                        <Video className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant={micEnabled ? "secondary" : "default"}
                      onClick={toggleMic}
                      disabled={!cameraEnabled}
                    >
                      {micEnabled ? (
                        <Mic className="w-4 h-4" />
                      ) : (
                        <MicOff className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant={screenSharing ? "secondary" : "default"}
                      onClick={screenSharing ? stopScreenShare : startScreenShare}
                    >
                      {screenSharing ? (
                        <MonitorOff className="w-4 h-4" />
                      ) : (
                        <Monitor className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Screen Share Preview */}
            {screenSharing && (
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative aspect-video bg-black">
                    <video
                      ref={screenRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-contain"
                    />
                    <Badge className="absolute top-2 left-2" variant="secondary">
                      Screen Share
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tips */}
            <Card className="hidden lg:block">
              <CardHeader className="py-3">
                <CardTitle className="text-sm">Interview Tips</CardTitle>
              </CardHeader>
              <CardContent className="py-0 pb-3">
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• Maintain eye contact with the camera</li>
                  <li>• Speak clearly and at a moderate pace</li>
                  <li>• Don't look away or switch tabs</li>
                  <li>• Use the STAR method for behavioral questions</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Chat Panel */}
          <Card className="lg:col-span-2 flex flex-col min-h-0">
            <CardHeader className="py-3 border-b">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Interview Conversation
              </CardTitle>
            </CardHeader>

            {/* Messages */}
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${
                    msg.role === "candidate" ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      msg.role === "interviewer"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {msg.role === "interviewer" ? (
                      <Bot className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === "interviewer"
                        ? "bg-muted"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        msg.role === "interviewer"
                          ? "text-muted-foreground"
                          : "text-primary-foreground/70"
                      }`}
                    >
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-muted rounded-lg p-3">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </CardContent>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Textarea
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Type your answer..."
                  className="min-h-[60px] max-h-[120px] resize-none"
                  disabled={isLoading}
                />
                <Button
                  onClick={sendMessage}
                  disabled={isLoading || !currentMessage.trim()}
                  className="self-end"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Press Enter to send, Shift+Enter for new line
              </p>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default InterviewPrep;
