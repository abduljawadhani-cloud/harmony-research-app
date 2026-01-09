import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, CheckCircle, Info, XCircle } from "lucide-react";

interface HomocysteineFeedbackProps {
  value: number | "";
}

interface FeedbackData {
  status: string;
  statusAr: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: React.ReactNode;
  message: string;
  messageAr: string;
}

export default function HomocysteineFeedback({ value }: HomocysteineFeedbackProps) {
  if (value === "" || value <= 0) {
    return null;
  }

  const getFeedback = (level: number): FeedbackData => {
    if (level < 4) {
      return {
        status: "Low - Methylation Depletion",
        statusAr: "منخفض - نقص المثيلة",
        color: "text-blue-700",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-300",
        icon: <Info className="h-5 w-5 text-blue-600" />,
        message: "Methylation depletion. Consider reviewing protein intake.",
        messageAr: "نقص في المثيلة. يُنصح بمراجعة تناول البروتين.",
      };
    } else if (level >= 5 && level <= 9) {
      return {
        status: "Optimal - Ideal Range",
        statusAr: "مثالي - المعدل الطبيعي",
        color: "text-green-700",
        bgColor: "bg-green-50",
        borderColor: "border-green-300",
        icon: <CheckCircle className="h-5 w-5 text-green-600" />,
        message: "Ideal Range. Balanced methylation cycle.",
        messageAr: "معدل مثالي. دورة مثيلة متوازنة.",
      };
    } else if (level >= 10 && level <= 14) {
      return {
        status: "Borderline - Early Dysfunction",
        statusAr: "حدي - خلل مبكر",
        color: "text-orange-700",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-300",
        icon: <AlertTriangle className="h-5 w-5 text-orange-600" />,
        message: "Early dysfunction. Recommend starting active B-vitamins support.",
        messageAr: "خلل مبكر. يُوصى ببدء دعم فيتامينات B النشطة.",
      };
    } else {
      // level >= 15
      return {
        status: "Danger - High Risk!",
        statusAr: "خطر - مخاطر عالية!",
        color: "text-red-700",
        bgColor: "bg-red-50",
        borderColor: "border-red-300",
        icon: <XCircle className="h-5 w-5 text-red-600" />,
        message: "High Risk! Immediate clinical intervention with methylation protocol is required.",
        messageAr: "مخاطر عالية! يتطلب تدخل سريري فوري مع بروتوكول المثيلة.",
      };
    }
  };

  const feedback = getFeedback(value);

  return (
    <Alert className={`${feedback.bgColor} ${feedback.borderColor} border-2 mt-3 animate-in fade-in slide-in-from-top-2 duration-300`}>
      <div className="flex items-start gap-3">
        {feedback.icon}
        <div className="flex-1">
          <AlertTitle className={`${feedback.color} font-bold text-base mb-2`}>
            {feedback.statusAr} ({feedback.status})
          </AlertTitle>
          <AlertDescription className="text-sm space-y-1">
            <p className="font-medium">{feedback.messageAr}</p>
            <p className="text-muted-foreground italic">{feedback.message}</p>
          </AlertDescription>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-current" />
              <span>القيمة المدخلة: {value} µmol/L</span>
            </div>
          </div>
        </div>
      </div>
    </Alert>
  );
}
