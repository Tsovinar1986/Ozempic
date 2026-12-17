"""Common GLP-1 topics: how to recognise them in a question, a careful built-in answer (used in
demo mode, when no Claude key is configured), and follow-up suggestions (used in every mode)."""

import re
from dataclasses import dataclass, field


@dataclass
class Topic:
    id: str
    keywords: list[str]
    answer: str
    follow_ups: list[str] = field(default_factory=list)


URGENT = Topic(
    id="urgent",
    keywords=["severe pain", "stomach pain", "abdominal pain", "pain in my back", "can't keep", "cant keep",
              "vomiting", "throwing up", "faint", "allergic", "swelling", "lump in my neck", "can't breathe",
              "cant breathe", "chest pain", "suicid", "self-harm", "hurt myself"],
    answer=(
        "**This could need medical attention right away.** If you have severe or persistent stomach pain "
        "(especially if it spreads to your back), can't keep fluids down, feel faint, notice swelling of the "
        "face or throat, trouble breathing, or a lump in your neck, please contact your doctor now or call "
        "your local emergency number.\n\nIf you're having thoughts of harming yourself, please reach out to "
        "a crisis line or emergency services straight away. You don't have to handle this alone."
    ),
    follow_ups=["What symptoms mean I should call my doctor?"],
)

TOPICS: list[Topic] = [
    URGENT,
    Topic("nausea", ["nausea", "nauseous", "queasy", "sick to my stomach", "burp", "sulfur"],
          "Nausea is one of the most common things people notice, especially in the first weeks and after a "
          "dose increase. For many people it eases as the body adjusts.\n\nThings people often find helpful:\n"
          "- Smaller meals, eaten slowly, and stopping when you first feel full\n"
          "- Going easy on greasy, fried or very sweet food\n- Sipping water through the day\n"
          "- Bland options like crackers, toast or broth on rough days\n\n"
          "If it's severe, lasts more than a few days, or you can't keep fluids down, call your doctor.",
          ["What should I eat on injection day?", "Will it get better after a dose increase?", "When should I call my doctor?"]),
    Topic("constipation", ["constipat", "bowel", "poop", "stool", "bloat", "gas"],
          "Constipation and bloating come up a lot, because the medication slows digestion.\n\n"
          "What people commonly try:\n- More water than usual\n- Fibre from vegetables, fruit, oats or beans, "
          "added gradually\n- Gentle movement like a daily walk\n\nAsk your pharmacist or doctor before "
          "starting a laxative or fibre supplement, and get checked if you have severe pain or haven't gone "
          "for several days.",
          ["What foods help with bloating?", "How much water should I drink?"]),
    Topic("food", ["eat", "food", "meal", "protein", "diet", "hungry", "appetite", "snack", "injection day", "recipe"],
          "With a smaller appetite, making each meal count helps.\n\n- Start meals with protein (eggs, Greek "
          "yoghurt, fish, chicken, tofu, beans)\n- Add vegetables and some whole grains\n- Eat small portions "
          "and stop at the first sign of fullness\n- Keep easy options ready for days you don't feel like "
          "cooking\n\nIf you're barely eating, mention it to your doctor or a dietitian so you still get "
          "enough nutrition.",
          ["How much protein should I aim for?", "What are easy high-protein snacks?", "What helps with nausea?"]),
    Topic("plateau", ["plateau", "stall", "stuck", "not losing", "stopped losing", "scale"],
          "Plateaus are very common and often temporary. Weight usually doesn't come off in a straight line.\n\n"
          "Things people look at:\n- Whether they're still eating enough protein\n- Strength training to "
          "keep muscle\n- Sleep and stress\n- Measuring progress in other ways too: clothes, energy, blood "
          "sugar\n\nIf you've been stuck for a while, it's worth discussing with your prescriber.",
          ["How do I keep muscle while losing weight?", "Help me prepare questions for my doctor"]),
    Topic("dose", ["dose", "titrat", "increase", "step up", "mg", "missed", "skip", "injection", "inject", "pen"],
          "Dose schedules are set by your prescriber, so I can't tell you to change, skip or adjust a dose. "
          "What people often share is that side effects can briefly return for a few days after stepping up.\n\n"
          "If you missed a dose or aren't sure what to do, check your medication leaflet or call your "
          "pharmacist, who can tell you exactly what applies to your medication.",
          ["Will side effects come back after a dose increase?", "Help me prepare questions for my doctor"]),
    Topic("hair", ["hair", "shedding", "bald"],
          "Some people notice more hair shedding a few months into faster weight loss. It's often linked to "
          "the weight loss itself rather than the medication, and for many it settles over time.\n\nEating "
          "enough protein helps, and your doctor can check things like iron or thyroid levels if it worries you.",
          ["How much protein should I aim for?"]),
    Topic("fatigue", ["tired", "fatigue", "energy", "exhausted", "sleep", "dizzy"],
          "Feeling tired is common, especially early on or when you're eating much less.\n\n- Make sure you're "
          "eating enough, with protein at each meal\n- Stay hydrated (electrolytes can help on low-food days)\n"
          "- Keep a regular sleep routine\n\nIf you feel dizzy, faint or very weak, contact your doctor.",
          ["What should I eat on low-appetite days?", "When should I call my doctor?"]),
    Topic("exercise", ["exercise", "workout", "gym", "muscle", "strength", "walk"],
          "Keeping muscle is one of the best things you can do while losing weight.\n\n- Strength training "
          "2-3 times a week, even with body weight or bands\n- Plenty of protein\n- Daily walking for energy "
          "and digestion\n\nStart gently, and check with your doctor if you have heart or joint concerns.",
          ["What are easy high-protein snacks?", "How do I get through a plateau?"]),
    Topic("cost", ["cost", "price", "insurance", "coverage", "shortage", "pharmacy", "supply", "expensive", "compounded"],
          "Cost and supply are a big part of many people's journey. Options people mention include checking "
          "insurance coverage and prior authorisation, manufacturer savings programmes, and asking the "
          "pharmacy about stock before refilling.\n\nIf you're considering compounded versions, talk it through "
          "with your prescriber and use a licensed pharmacy.",
          ["Help me prepare questions for my doctor"]),
    Topic("alcohol", ["alcohol", "drink", "wine", "beer"],
          "Many people say they want alcohol less on GLP-1 medications, and some find it hits harder or "
          "worsens nausea. If you do drink, go slowly, eat first and drink water alongside. Your doctor can "
          "advise what's safe with your other medications.",
          ["What helps with nausea?"]),
    Topic("doctor", ["doctor", "appointment", "prescriber", "questions to ask", "nurse", "visit"],
          "Here's a starting list to bring to your appointment:\n\n- How am I doing on my current dose, and "
          "what's the plan for the next step?\n- Which side effects should make me call you?\n- How much "
          "protein and water should I aim for?\n- Should any of my other medications change?\n- How will we "
          "measure progress besides weight?\n\nTell me what's been happening this week and I can tailor it.",
          ["What symptoms mean I should call my doctor?"]),
]

DEFAULT_FOLLOW_UPS = ["What helps with nausea?", "What should I eat on injection day?", "Help me prepare questions for my doctor"]

FALLBACK_ANSWER = (
    "Thanks for sharing that. I can help with things like side effects (nausea, constipation, tiredness), "
    "what to eat, dose steps, plateaus, exercise, cost and supply, or preparing questions for your doctor. "
    "Could you tell me a little more about what's going on?"
)


def match(question: str) -> Topic | None:
    q = question.lower()
    best, best_hits = None, 0
    for topic in TOPICS:
        hits = sum(1 for k in topic.keywords if re.search(r"\b" + re.escape(k), q))
        if topic is URGENT and hits:
            return URGENT
        if hits > best_hits:
            best, best_hits = topic, hits
    return best


def follow_ups(question: str) -> list[str]:
    topic = match(question)
    return (topic.follow_ups if topic else DEFAULT_FOLLOW_UPS)[:3]
