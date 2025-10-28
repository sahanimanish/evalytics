import React, { useState } from "react";
import { BarChart3 } from "lucide-react";
import EvaluationsSummary from "./EvaluationsSummary";
import EvaluationDetails from "./EvaluationDetails";

export const ResultsDashboard = ({ projectId }) => {
  const [selectedEvaluation, setSelectedEvaluation] = useState("recent");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Evaluation Results</h2>
            <p className="text-muted-foreground">Analyze and compare model performance metrics</p>
          </div>
        </div>
        <div>
          {selectedEvaluation !== "recent" && (
            <button
              className="btn btn-ghost"
              onClick={() => setSelectedEvaluation("recent")}
            >
              Back to summary
            </button>
          )}
        </div>
      </div>

      {selectedEvaluation === "recent" ? (
        <EvaluationsSummary projectId={projectId} onSelectEvaluation={setSelectedEvaluation} />
      ) : (
        <EvaluationDetails evaluationId={selectedEvaluation} onBack={() => setSelectedEvaluation("recent")} />
      )}
    </div>
  );
};

export default ResultsDashboard;