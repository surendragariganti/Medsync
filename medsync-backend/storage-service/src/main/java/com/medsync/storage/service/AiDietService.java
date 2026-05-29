package com.medsync.storage.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class AiDietService {

    @Value("${ai.enabled}")
    private boolean aiEnabled;

    public String generateDietPlan(String diagnosis, String patientName) {
        log.info("AI diet plan generated (mock) for diagnosis: {}", diagnosis);

        if (diagnosis == null || diagnosis.isBlank()) {
            return getGeneralDietPlan(patientName);
        }

        String diagnosisLower = diagnosis.toLowerCase();

        if (diagnosisLower.contains("cardiac") || diagnosisLower.contains("heart")
                || diagnosisLower.contains("atrial") || diagnosisLower.contains("hypertension")) {
            return getCardiacDietPlan(patientName);
        }

        if (diagnosisLower.contains("diabetes") || diagnosisLower.contains("diabetic")) {
            return getDiabeticDietPlan(patientName);
        }

        if (diagnosisLower.contains("kidney") || diagnosisLower.contains("renal")) {
            return getRenalDietPlan(patientName);
        }

        if (diagnosisLower.contains("liver") || diagnosisLower.contains("hepatic")) {
            return getLiverDietPlan(patientName);
        }

        return getGeneralDietPlan(patientName);
    }

    private String getCardiacDietPlan(String patientName) {
        return "For " + patientName + ", a heart-healthy diet is strongly recommended: limit sodium intake to less than 1,500 mg per day and avoid processed foods, canned soups, and fast food. " +
                "Emphasize omega-3 rich foods such as salmon, mackerel, walnuts, and flaxseeds, along with a diet rich in fruits, vegetables, and whole grains to support cardiovascular health. " +
                "Avoid saturated fats, trans fats, and cholesterol-heavy foods; opt for olive oil, avocados, and lean proteins such as chicken or legumes, and limit alcohol to no more than one drink per day.";
    }

    private String getDiabeticDietPlan(String patientName) {
        return "For " + patientName + ", a low-glycemic diet is essential: prioritize complex carbohydrates such as brown rice, quinoa, oats, and sweet potatoes while strictly avoiding refined sugars, white bread, sugary beverages, and sweets. " +
                "Consume balanced meals with adequate fiber (25-30 g/day) from vegetables, legumes, and whole grains to help regulate blood glucose levels and prevent spikes. " +
                "Monitor carbohydrate portions carefully (45-60 g per meal), include lean proteins and healthy fats at each meal, and take supplemental chromium and magnesium as recommended by your physician to support insulin sensitivity.";
    }

    private String getRenalDietPlan(String patientName) {
        return "For " + patientName + ", a kidney-protective diet is critical: limit potassium-rich foods such as bananas, oranges, potatoes, and tomatoes, and restrict phosphorus intake by avoiding dairy products, nuts, seeds, and dark-colored colas. " +
                "Protein intake should be moderated to 0.6-0.8 g/kg of body weight per day using high-quality sources such as eggs and lean meats to reduce the burden on the kidneys. " +
                "Sodium should be restricted to less than 2,000 mg daily to control blood pressure and fluid retention; work closely with a renal dietitian to tailor fluid intake based on your current kidney function levels.";
    }

    private String getLiverDietPlan(String patientName) {
        return "For " + patientName + ", a liver-supportive diet is recommended: completely abstain from alcohol and avoid high-fat, fried, and processed foods that increase the liver's metabolic burden. " +
                "Consume a diet rich in antioxidants from colorful vegetables and fruits, especially leafy greens, beets, and berries, and include cruciferous vegetables like broccoli and Brussels sprouts to support liver detoxification pathways. " +
                "Prioritize moderate lean protein intake, complex carbohydrates, and healthy fats from olive oil; ensure adequate hydration and consider supplementing with vitamin E and milk thistle only under physician guidance to support hepatic cell regeneration.";
    }

    private String getGeneralDietPlan(String patientName) {
        return "For " + patientName + ", a well-balanced and nutritious diet is recommended: consume a variety of fruits, vegetables, whole grains, and lean proteins to support recovery and overall well-being, aiming for at least five servings of fruits and vegetables daily. " +
                "Maintain adequate hydration by drinking 8-10 glasses of water per day, limit sodium to less than 2,300 mg daily, and avoid processed foods, excess sugar, and saturated fats to reduce inflammation. " +
                "Include calcium-rich foods (dairy or fortified alternatives), vitamin D, and iron-rich sources in your daily diet; take any prescribed supplements as directed and schedule a follow-up with a registered dietitian for a personalized nutrition plan.";
    }
}
