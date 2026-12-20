// Per-campaign impact copy. Deliberately direct and urgent: it tells the donor
// exactly what their chosen amount does for THIS person, not a generic promise.
import type { CampaignLang } from "@/i18n/campaign-copy";

type Tiers = { low: string; mid: string; high: string };

const IMPACT: Record<string, Tiers> = {
  "nepal-floods-emergency-relief-for-families-and-children": {
    low: "Buys clean water and a wound-care kit for one survivor today. Infection is killing people the flood didn't.",
    mid: "Covers blankets, food and a tent for a family sleeping in the mud tonight — with three more days of rain coming.",
    high: "Funds a mobile medical run by air into Rasuwa or Nuwakot: antibiotics, medicine and supplies for dozens of people the roads can no longer reach.",
  },
  "help-samuel-with-his-amc-treatment": {
    low: "Covers the co-pay for one of Samuel's physical therapy sessions. Miss one, and his joints stiffen a little more — some of that loss is permanent.",
    mid: "Pays for a full week of therapy plus the transport to get him there. This is the treatment window his doctors say cannot wait.",
    high: "Funds a month of specialist care, splints and therapy. This is the gift that decides whether Samuel ever stands on his own.",
  },
  "help-lilah-fight-rare-brain-cancer": {
    low: "Buys the reagents for one lab test — the small experiment that becomes the treatment meeting the next child at diagnosis.",
    mid: "Funds a full day of pediatric brain tumor research. ATRT gives families no warning — this is the only warning the next child will get.",
    high: "Pushes forward a research effort against one of the deadliest childhood cancers. Lilah lived because strangers paid for this science before they knew her name. This is how the next child lives too.",
  },
  "redeemers-hope-orphanage-uganda": {
    low: "Feeds an orphaned child for days. Tonight, some of them will go to sleep hungry — this decides who doesn't.",
    mid: "Covers clean water, food and a medicine supply for the orphanage this week. A treatable infection should never be a death sentence.",
    high: "Funds food, school fees and healthcare for the whole orphanage. Forty children have no parents — this is how they get a childhood anyway.",
  },

  "help-jazlyns-baby-boy-fight-cystic-fibrosis": {
    low: "Buys Liam's airway medication for the next few days. Without it, his lungs fill up again.",
    mid: "Covers the 3-hour drive to treatment plus a full round of therapy. Miss it and he loses ground he can't get back.",
    high: "Funds weeks of respiratory treatment. This is the gift that keeps a baby breathing on his own.",
  },
  "ayuda-a-patricia-con-morfina-y-tratamiento": {
    low: "Paga una dosis de morfina. Sin ella, su hijo pasa la noche gritando de dolor.",
    mid: "Cubre los medicamentos y el traslado de una semana completa. Nadie vuelve a casa a sufrir.",
    high: "Financia el tratamiento de todo un mes. Es la diferencia entre agonía y dignidad.",
  },
  "help-ollie-fight-his-brain-tumor": {
    low: "Pays for Ollie's phenobarbital for the next few days. Without it, the seizures come back tonight.",
    mid: "Covers the emergency vet visit and the scans on his tumor. Every day of waiting is more brain damage.",
    high: "Funds the full tumor treatment. This is the difference between Ollie waking up tomorrow or not waking up at all.",
  },
  "ayuda-a-ollie-a-luchar-contra-su-tumor-cerebral": {
    low: "Paga el fenobarbital de Ollie para los próximos días. Sin él, las convulsiones vuelven esta misma noche.",
    mid: "Cubre la consulta de emergencia y los exámenes de su tumor. Cada día de espera es más daño cerebral.",
    high: "Financia el tratamiento completo del tumor. Es la diferencia entre que Ollie despierte mañana o no despierte nunca.",
  },
  "urgent-help-for-noras-aggressive-facial-cancer": {
    low: "Buys clean dressings and painkillers so Nora's open wound stops being cleaned with old rags.",
    mid: "Covers a hospital trip, the biopsy fees and a week of medication. Without it she just lies there bleeding.",
    high: "Funds a real share of the surgery that removes the tumor from her face. This is what keeps Christopher's mother alive.",
  },
  "help-charmaine-after-her-ex-husband-set-her-on-fire": {
    low: "Buys diapers, food and clean water for Charmaine and 2-year-old Amari today. Right now there are days with nothing.",
    mid: "Covers a week of food plus the medication and wound care her burned body needs to stop getting worse.",
    high: "Funds medical care and building materials for a safe roof. A man burned her life down — this is what rebuilds it.",
  },




  "help-robert-afford-scleral-lenses-and-eye-surgery": {
    low: "Helps cover eye drops and exam fees. Right now Robert is losing detail he'll never recover.",
    mid: "Pays for a scleral lens fitting session — the step that gives him functional sight again.",
    high: "Funds the lenses or a share of the surgery itself. This is how Robert stops going blind.",
  },
  "help-support-isla-and-her-family": {
    low: "Covers anti-nausea medication so Isla can eat after chemo instead of vomiting all night.",
    mid: "Pays for a full chemotherapy trip: fuel, hospital parking, meals, medication.",
    high: "Funds an entire treatment cycle. Skipping cycles is how leukaemia wins — you make sure it doesn't.",
  },
  "save-jazzys-life-brain-cancer": {
    low: "Keeps Jazzy off the street tonight and her medication in her hand.",
    mid: "Covers a week of shelter plus her next round of cancer treatment.",
    high: "Pays for treatment and safe housing together. Nobody should fight brain cancer from a car.",
  },
  "julian-liver-transplant": {
    low: "Buys the pre-transplant meds keeping Julián's liver from shutting down this week.",
    mid: "Covers transplant workup tests and travel to the transplant center.",
    high: "Funds a major piece of the transplant itself. Without the money, he simply isn't listed.",
  },
  "for-alana-with-love": {
    low: "Covers medical supplies for Alana's next few days of care.",
    mid: "Pays for a specialist visit and the therapy that keeps her progressing.",
    high: "Funds a full month of care for Alana — the stability her family can no longer buy.",
  },
  "pat-behan-als": {
    low: "Buys breathing supplies Pat needs to get through the night.",
    mid: "Covers a home care shift so Pat isn't left alone as ALS takes his strength.",
    high: "Funds the equipment ALS demands: lift, ventilator support, adapted care. Time is the one thing he can't buy.",
  },
  "find-cure-mecfs": {
    low: "Funds lab supplies for a single research run — real data, not hope.",
    mid: "Pays for a full day of research on a disease that's left millions bedbound.",
    high: "Funds a research sprint. Every month without answers is another patient losing a decade of life.",
  },
  "kari-erickson-medical": {
    low: "Covers Kari's prescriptions this week so she doesn't ration them.",
    mid: "Pays for a specialist appointment and the tests she's been postponing.",
    high: "Funds her treatment plan outright. Waiting has already cost her too much.",
  },
  "baby-conor-support": {
    low: "Buys formula, monitors and supplies Conor needs at home right now.",
    mid: "Covers a NICU follow-up visit plus the travel his parents can't afford.",
    high: "Funds weeks of specialist care for a baby whose life is measured in appointments he must not miss.",
  },
  "caitie-sokley": {
    low: "Covers a day of medication so Caitie isn't choosing between pills and food.",
    mid: "Pays for a treatment session and the transport to get there.",
    high: "Funds her next full phase of treatment. This is the gift that keeps her fighting.",
  },
  "randy-medical-dental": {
    low: "Covers an infection-fighting prescription before it spreads.",
    mid: "Pays for an extraction or urgent dental procedure Randy has waited years for.",
    high: "Funds the full surgical work — ending pain he's lived with every single day.",
  },
  "christmas-for-charlotte": {
    low: "Puts food on Charlotte's table this week.",
    mid: "Covers heating, groceries and gifts so a sick child gets one normal Christmas.",
    high: "Funds the whole season: care, bills, and a Christmas that isn't spent in fear.",
  },
  "standing-with-mieke": {
    low: "Covers Mieke's medication for the coming days.",
    mid: "Pays for a treatment session and the help she needs at home.",
    high: "Funds a full month of care — the difference between fighting and giving up.",
  },
  "charlotte-recovering-rebuilding": {
    low: "Buys the basics her family lost — nothing extra, just survival.",
    mid: "Covers a week of therapy plus rent so recovery doesn't end in eviction.",
    high: "Funds months of rebuilding: therapy, housing, stability. A life restarted, not abandoned.",
  },
  "gift-of-grace": {
    low: "Covers Grace's daily supplies and medication.",
    mid: "Pays for a therapy session that protects the progress she's fought for.",
    high: "Funds a full treatment block for Grace. Progress stops the moment money does.",
  },
  "cameron-accessible-life": {
    low: "Covers repairs and parts for the equipment Cameron depends on daily.",
    mid: "Pays for accessible transport and therapy this month.",
    high: "Funds a wheelchair-accessible upgrade — freedom instead of four walls.",
  },
  "savannah-healing-journey": {
    low: "Covers Savannah's prescriptions for the week.",
    mid: "Pays for a therapy session plus travel to her specialist.",
    high: "Funds an entire phase of her recovery. Healing delayed is healing denied.",
  },
  "hector-lung-transplant": {
    low: "Buys the oxygen supplies Hector needs to breathe today.",
    mid: "Covers transplant evaluation tests and travel to the center.",
    high: "Funds a major share of the transplant. Without funding he stays on oxygen until it stops working.",
  },
  "dan-thienes-recovery": {
    low: "Covers pain medication and wound care after the crash.",
    mid: "Pays for a rehab session — the only thing standing between Dan and permanent damage.",
    high: "Funds weeks of intensive rehab. This is what decides whether he walks again.",
  },
  "itamar-rehabilitation": {
    low: "Covers rehab supplies for the next sessions.",
    mid: "Pays for a full week of physiotherapy Itamar can't skip.",
    high: "Funds an entire rehabilitation block. Stop the therapy and the body stops recovering.",
  },
  "kinslee-fight-leukemia": {
    low: "Buys the medication that lets Kinslee keep food down after chemo.",
    mid: "Covers a chemo trip: hospital travel, lodging, meds for a little girl who never chose this.",
    high: "Funds a complete chemotherapy cycle. Miss a cycle and leukemia gains ground.",
  },
  "lindsay-kervick-als": {
    low: "Covers daily care supplies as ALS takes more from Lindsay each week.",
    mid: "Pays for a caregiver shift and breathing equipment rental.",
    high: "Funds the equipment and care ALS demands. There is no version of this where waiting helps.",
  },
  "ryders-rehab": {
    low: "Covers therapy materials for Ryder's next sessions.",
    mid: "Pays for a full brain-rehab session — the work that rebuilds what he lost.",
    high: "Funds an intensive rehab program. His brain heals now or the window closes.",
  },
  "seans-accident": {
    low: "Covers medication and dressings after the collision.",
    mid: "Pays for a rehab session plus transport to the hospital.",
    high: "Funds weeks of surgery recovery and therapy. This is how Sean gets his body back.",
  },
  "lillie-gets-to-walk": {
    low: "Covers braces, fittings and supplies for Lillie's legs.",
    mid: "Pays for a physiotherapy session that gets her one step closer.",
    high: "Funds the surgery or equipment that literally lets a child walk.",
  },
  "help-hollis-heal": {
    low: "Covers Hollis's medication and supplies this week.",
    mid: "Pays for a treatment visit plus the travel his family can't cover.",
    high: "Funds a full treatment phase for Hollis — no gaps, no setbacks.",
  },
  "baby-bowen-heart-warrior": {
    low: "Covers heart medication keeping Bowen stable today.",
    mid: "Pays for a cardiology visit and the trip to the children's hospital.",
    high: "Funds a share of open-heart surgery. A baby's heart doesn't wait for fundraising.",
  },
  "ella-rose": {
    low: "Covers Ella Rose's medication and daily care supplies.",
    mid: "Pays for a specialist appointment and therapy session.",
    high: "Funds a full month of the care that keeps her stable and home.",
  },
  "gabriel-5-years-new-chance-to-fight": {
    low: "Buys medication so a 5-year-old isn't in pain tonight.",
    mid: "Covers a treatment session and hospital travel for Gabriel.",
    high: "Funds a full treatment cycle — the chance to fight that money alone decides.",
  },
  "prosthesis-medical-expenses-rodrigo": {
    low: "Covers wound care and supplies for Rodrigo's limb.",
    mid: "Pays for a prosthetic fitting session and rehab.",
    high: "Funds the prosthesis itself. This is how Rodrigo stands up and works again.",
  },
  "catarina-help-me-live": {
    low: "Covers Catarina's medication for the coming days.",
    mid: "Pays for a treatment session and the travel to receive it.",
    high: "Funds an entire treatment block. She is asking for time — you can buy it.",
  },
  "sergio-pancreatic-cancer": {
    low: "Covers pain control so Sérgio can sleep tonight.",
    mid: "Pays for pre-surgery tests and hospital transport.",
    high: "Funds a major share of urgent surgery. Pancreatic cancer measures delay in weeks of life.",
  },
  "babita-help-to-survive-cancer": {
    low: "Covers a day of stage IV cancer medication for Babita.",
    mid: "Pays for a chemotherapy session she'd otherwise skip.",
    high: "Funds a full chemo cycle. Stopping treatment at stage IV is a death sentence.",
  },
  "leonor-foxg1-syndrome": {
    low: "Covers therapy supplies and medication for Leonor.",
    mid: "Pays for a week of the intensive therapy her brain depends on.",
    high: "Funds months of specialised therapy — every month lost is development she never regains.",
  },
  "francisco-urgent-hip-surgery": {
    low: "Covers pain medication so Mr. Francisco can move at all.",
    mid: "Pays for pre-op exams and transport to the hospital.",
    high: "Funds a large share of the hip surgery. Without it he stays bedbound — and bedbound kills the elderly.",
  },
  "anita-emilio-preeclampsia": {
    low: "Covers newborn supplies and Anita's medication.",
    mid: "Pays for a postpartum specialist visit plus NICU travel.",
    high: "Funds weeks of recovery care for a mother and baby who nearly died together.",
  },
  "baby-sofia-hydrocephalus": {
    low: "Covers medication controlling the pressure in Sofia's head.",
    mid: "Pays for neurosurgery follow-up and the trip to the hospital.",
    high: "Funds the shunt procedure. Untreated hydrocephalus causes brain damage — fast.",
  },
  "idris-congenital-heart-tga": {
    low: "Covers medication keeping Idris's oxygen levels survivable.",
    mid: "Pays for cardiac tests and travel to the surgical team.",
    high: "Funds a share of open-heart surgery for a baby who cannot wait for another fundraiser.",
  },
  "grandma-pulmonary-fibrosis": {
    low: "Covers oxygen supplies so she can breathe through the night.",
    mid: "Pays for a pulmonology visit and a week of medication.",
    high: "Funds oxygen therapy and treatment for months. Every breath she takes is bought.",
  },
  "david-mobility": {
    low: "Covers repairs and parts so David's chair keeps moving.",
    mid: "Pays for physiotherapy and accessible transport this month.",
    high: "Funds the mobility equipment that gets David out of a bed and back into his life.",
  },
  "help-mia-fight-leukemia": {
    low: "Covers anti-nausea meds so Mia can eat after chemo.",
    mid: "Pays for a chemo trip: lodging, fuel, medication for one cycle.",
    high: "Funds a full treatment cycle. In leukemia, delay is the disease's best weapon.",
  },
  "rebuild-lincoln-elementary": {
    low: "Replaces books and supplies for one classroom that burned.",
    mid: "Rebuilds a full classroom's essentials so kids stop learning in a hallway.",
    high: "Funds the rebuild of an entire teaching space. Without it, hundreds of kids lose a year.",
  },
  "shelter-for-100-rescue-dogs": {
    low: "Feeds and vaccinates a rescue dog for a week.",
    mid: "Covers medical care and shelter for a dog pulled off the street.",
    high: "Funds kennels, food and vet care for dozens of dogs. Without space, they're euthanised.",
  },
  "hurricane-relief-florida": {
    low: "Delivers water, food and diapers to a family with nothing left.",
    mid: "Covers emergency supplies and shelter for a displaced family this week.",
    high: "Funds relief for multiple families — roofs, food, medicine, right now.",
  },
  "clean-water-appalachia": {
    low: "Provides safe drinking water to a household this month.",
    mid: "Funds filtration for a family currently drinking contaminated water.",
    high: "Funds a well or system repair — clean water for an entire community, permanently.",
  },
  "meals-for-veterans": {
    low: "Feeds a veteran hot meals for several days.",
    mid: "Covers a week of warm meals for a veteran who served and got left behind.",
    high: "Feeds dozens of veterans through the coldest weeks of winter.",
  },
  "art-therapy-for-teens": {
    low: "Covers materials for one teen's therapy session.",
    mid: "Funds a month of art therapy for a teen in foster care with no one else.",
    high: "Funds a full therapy program — for kids whose alternative is nothing at all.",
  },
  "solar-panels-community-center": {
    low: "Buys wiring and hardware for the installation.",
    mid: "Funds a solar panel that keeps the lights on for free, permanently.",
    high: "Funds a whole array — every dollar saved goes straight back into feeding this neighborhood.",
  },
  "adaptive-bikes-for-kids": {
    low: "Covers parts and fitting for an adaptive bike.",
    mid: "Funds a major share of one bike — the first time a child rides with everyone else.",
    high: "Buys adaptive bikes outright. You decide whether a kid watches from the curb or rides.",
  },
  "emergency-surgery-for-luna": {
    low: "Covers Luna's pain medication until surgery.",
    mid: "Funds pre-op tests and anesthesia for her emergency operation.",
    high: "Funds the surgery itself. Without it, Luna is put down — that's the whole choice.",
  },
  "food-pantry-restock": {
    low: "Puts groceries in one family's hands this week.",
    mid: "Restocks shelves for a dozen families going hungry right now.",
    high: "Restocks the pantry for weeks. Empty shelves mean children skipping dinner.",
  },
  "housing-for-single-moms": {
    low: "Covers essentials for a mom and kids just off the street.",
    mid: "Funds a week of safe transitional housing for one family.",
    high: "Funds a month of housing plus job coaching — the difference between shelter and a way out.",
  },
  "coding-camp-for-girls": {
    low: "Covers materials for one girl's spot in camp.",
    mid: "Funds a full scholarship seat for a girl who'd otherwise never touch code.",
    high: "Funds multiple scholarships plus equipment — futures, not just a class.",
  },
  "wildfire-recovery-california": {
    low: "Delivers emergency supplies to a family who lost their home.",
    mid: "Covers temporary shelter and basics for a displaced family.",
    high: "Funds recovery for multiple families rebuilding from ash.",
  },
  "diabetes-supplies-for-kids": {
    low: "Buys test strips and insulin supplies for a child this week.",
    mid: "Covers a month of insulin and monitoring for an uninsured kid.",
    high: "Funds months of supplies. Rationing insulin puts children in the ICU — or the morgue.",
  },
  "reforest-oregon-trails": {
    low: "Plants and protects several trees on burned trail.",
    mid: "Restores a section of trail and the canopy that shades it.",
    high: "Funds a full replanting crew — forest that returns in our lifetime instead of never.",
  },
  "prosthetic-for-veteran": {
    low: "Covers socket adjustments and supplies.",
    mid: "Funds a fitting appointment and rehab session.",
    high: "Funds a major share of the prosthetic. He gave a limb; don't make him beg for a leg.",
  },
  "music-lessons-title-i-schools": {
    low: "Covers supplies and sheet music for a student.",
    mid: "Funds a month of lessons for a kid with no other access to music.",
    high: "Funds instruments and a full term of teaching for a whole classroom.",
  },
  "senior-companions-program": {
    low: "Funds visits so an isolated senior sees a human face this week.",
    mid: "Covers a month of companion visits and wellness checks.",
    high: "Funds companionship for multiple seniors. Loneliness kills them quietly — this stops it.",
  },
  "help-namulisa-live-with-eye-cancer": {
    low: "Covers pain relief and dressings for Namulisa's eye.",
    mid: "Pays for a treatment session and travel to the cancer unit.",
    high: "Funds surgery and treatment. Eye cancer spreads — every delayed week costs her more.",
  },
  "hope-for-baby-axels-journey": {
    low: "Covers medication and supplies for Axel's next few days.",
    mid: "Pays for a hospital trip plus a specialist visit for a baby fighting to grow.",
    high: "Funds weeks of specialist care. Babies like Axel don't get a second window.",
  },
  "help-joyce-urgent-jaw-tumour-surgery": {
    low: "Covers pain medication so Joyce can eat and sleep tonight.",
    mid: "Pays for pre-surgical scans and transport to the hospital.",
    high: "Funds a major share of the operation. The tumour is growing into her airway — surgery is survival.",
  },
  "support-taras-cancer-treatment": {
    low: "Covers a day of Tara's cancer medication.",
    mid: "Pays for a chemotherapy session plus the travel to get there.",
    high: "Funds a full treatment cycle. Cancer doesn't pause while she raises money.",
  },
  "help-and-shelter-the-vulnerable": {
    low: "Gets a person off the street with food and blankets tonight.",
    mid: "Covers a week of shelter and meals for someone with nowhere to go.",
    high: "Funds shelter and support for multiple people. Outside, winter finishes what poverty starts.",
  },
  "together-for-teddy": {
    low: "Buys medication so a 3-year-old isn't screaming in pain.",
    mid: "Covers a chemo session plus the hospital travel his parents can't afford.",
    high: "Funds a full treatment cycle for Teddy. He is three. He cannot fundraise for himself.",
  },
  "help-cassiel-fight-stage-4-neuroblastoma": {
    low: "Buys Cassiel anti-nausea medication so he can keep food down after chemo — one small pill that decides whether he gets stronger or weaker today.",
    mid: "Covers the gas, parking and one night near the hospital for his next scan. Missing a scan is not an option when neuroblastoma spreads this fast.",
    high: "Funds a full week of chemotherapy co-pays and travel costs. This is the week that either shrinks the tumor or lets it keep growing.",
  },
  "help-my-children-survive-in-gaza": {
    low: "Buys flour, rice and clean water for Wafaa's children this week — the difference between eating and going to sleep hungry again.",
    mid: "Covers the medication one of her three sick children needs and cannot get from a destroyed hospital.",
    high: "Moves one more child closer to the crossing and out of the range of the bombs. This is evacuation money, not comfort money.",
  },
  "help-nicole-fight-cancer-as-a-single-mother": {
    low: "Buys anti-nausea medication and groceries so Nicole's kids eat while she is too weak to stand.",
    mid: "Covers a chemotherapy co-pay plus the ride to the cancer center she otherwise has to skip.",
    high: "Funds a full treatment cycle and keeps the rent paid. Missing treatment is how this becomes terminal.",
  },
};


const ES_FALLBACK: Tiers = {
  low: "Ayuda con lo esencial, pero la meta sigue lejos y el tiempo no está de su lado.",
  mid: "Cubre medicamentos y un traslado al hospital. Es el monto que mantiene el tratamiento en marcha.",
  high: "Financia un procedimiento crítico. Esta donación puede ser la diferencia entre vivir y perderlo todo.",
};

function tierOf(amount: number): keyof Tiers {
  if (amount >= 250) return "high";
  if (amount >= 50) return "mid";
  return "low";
}

/**
 * Campaign-specific impact line for a donation amount.
 * Returns null when the campaign has no dedicated copy so the caller can
 * fall back to the generic dictionary line.
 */
export function campaignImpact(
  campaignId: string,
  amount: number,
  lang?: CampaignLang,
): string | null {
  if (campaignId === "support-wyatts-battle-against-terminal-cancer") return "Contributions support the medical and transportation expenses described in Wyatt's appeal.";
  if (campaignId === "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind") return "Contributions support Bernadette and her children's needs described in her cancer appeal.";
  if (campaignId === "NathansBrainTumor") return "Contributions support the treatment and living expenses described in Nathan's appeal.";
  if (campaignId === "d8j8nn-urgent-support-for-my-second-heart-surgery") return "Contributions support the second heart surgery described in Georgina's appeal.";
  if (campaignId === "get-necessities-for-less-privileged-girls") {
    return "Contributions support basic necessities for less privileged girls in Uganda.";
  }
  if (campaignId === "help-grayson-reach-his-surgery-goal") {
    return "Contributions support Grayson's brain tumor surgery fund.";
  }
  if (campaignId === "help-deontae-avoid-being-homeless") {
    return "Contributions support housing and essential expenses for Deontae and his family.";
  }
  if (campaignId === "help-baby-gio-fight-stage-4-neuroblastoma-cancer") {
    return "Contributions support Gio's family during his cancer treatment.";
  }
  if (campaignId === "help-keep-victoria-safely-housed") {
    return "Contributions support the rent and safe-housing needs described in Victoria's appeal.";
  }
  if (campaignId === "save-the-wookie-grace-connolly-relief-fund") {
    return "Contributions support Grace's rent, health insurance, groceries, medical bills and living expenses during cancer treatment.";
  }
  if (campaignId === "secure-a-safe-home-for-kids-hope-uganda") {
    return "Contributions support the land purchase and safe-home needs described in Kids Hope Uganda's appeal.";
  }
  if (campaignId === "4tjb7-ayudemos-a-adrian") {
    return "Las contribuciones apoyan el medicamento Exjade y los controles médicos descritos en la campaña de Adrian.";
  }
  if (campaignId === "help-louis-get-treatment-and-keep-a-home") {
    return "Contributions support the treatment and rent needs described in Louis's public appeal.";
  }
  const tiers = IMPACT[campaignId];
  if (!tiers) return lang === "es" ? ES_FALLBACK[tierOf(amount)] : null;
  return tiers[tierOf(amount)];
}
