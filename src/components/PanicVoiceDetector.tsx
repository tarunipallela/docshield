import { useEffect } from "react";

interface Props {
  onPanic: () => void;
}

const PanicVoiceDetector = ({ onPanic }: Props) => {
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.log("Speech Recognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const transcript =
        event.results[event.results.length - 1][0].transcript.toLowerCase();

      console.log("Heard:", transcript);

      const panicWords = [
        "help",
        "sos",
        "emergency",
        "save me",
        "security",
        "stop"
      ];

      const detected = panicWords.some(word =>
        transcript.includes(word)
      );

      if (detected) {
        console.log("🚨 PANIC COMMAND DETECTED");
        onPanic();
      }
    };

    recognition.onerror = (event: any) => {
      console.log("Speech recognition error:", event.error);
    };

    recognition.start();

    return () => {
      recognition.stop();
    };
  }, [onPanic]);

  return null;
};

export default PanicVoiceDetector;