import { brand } from "@/config/brand";

const lovableAssetRoot =
  "https://id-preview--2a552230-4a1f-4f70-a37d-03fc95fb9b5b.lovable.app/__l5e/assets-v1/";
// Pointers re-owned by this deployment resolve against its own reachable host.
const projectAssetRoot =
  "https://id-preview--fd21a222-ed18-4591-9bbb-11be70486cdc.lovable.app/__l5e/assets-v1/";
const legacyAssetRoot = "https://hopeful-campaigns-hub.lovable.app/__l5e/assets-v1/";
const migratedPhotoPrefix = "/images/lovable-";

// Original campaign files served by the site's static deployment.
const migratedPhotos = new Map([
  ["d0fa2d56-662f-4e7f-b8a8-482b7366a0da", "/images/lovable-adrian-cover.png"],
  ["600d9229-dc89-424b-8363-187baae609a0", "/images/lovable-adrian-organizer.jpg"],
  ["9252fd46-4f31-40db-b9f9-3c8166671618", "/images/lovable-andrew-1.jpg"],
  ["1ac80bc4-b10e-4b6f-903b-eea09b9d95ba", "/images/lovable-andrew-2.jpg"],
  ["6a739f16-0ef7-4ae9-93ed-1752e0617291", "/images/lovable-andrew-3.jpg"],
  ["ba8db696-09a2-4132-8f65-893bae831b25", "/images/lovable-andrew-4.jpg"],
  ["d2505b3a-1ae5-4d5d-a985-20fa6884068c", "/images/lovable-andrew-5.jpg"],
  ["62367e30-7213-46ea-bf3b-ab2b8e8f690f", "/images/lovable-andrew-6.jpg"],
  ["7d54cb5b-fcef-48a3-90fd-c24d8c9f9ed1", "/images/lovable-andrew-7.jpg"],
  ["d6f32433-8cf2-432b-b213-9b15bd5b2d09", "/images/lovable-andrew-cover.jpg"],
  ["7f5eea52-7eaf-465d-9195-2bd6d347950a", "/images/lovable-andrew-organizer.jpg"],
  ["76d6056e-5647-43d0-b410-ed22d7b6697e", "/images/lovable-cancer-1.jpg"],
  ["babc6290-4ea4-49da-b9fe-33b380372294", "/images/lovable-cancer-2.jpg"],
  ["ce9e2b8a-e51e-4001-b055-d4aaf2ed2758", "/images/lovable-cancer-3.jpg"],
  ["3589dacb-6c83-429d-bd5f-6e47ccb7ec4f", "/images/lovable-cancer-4.jpg"],
  ["023dc142-d7c7-43be-a84e-baf05d8b44bd", "/images/lovable-cancer-cover.jpg"],
  ["4ab3df1a-64d3-4c76-a824-42ed9fd264e3", "/images/lovable-deontae-1.jpg"],
  ["669876bc-b8e6-4c76-8ad8-97d564b854ef", "/images/lovable-deontae-cover.png"],
  ["ab748863-4697-4b96-b227-42b9c167b579", "/images/lovable-gio-1.jpg"],
  ["4876bd2e-7edc-48ad-b3fc-e07ab80bf510", "/images/lovable-gio-cover.png"],
  ["1d3bf1ac-cfae-4340-bf22-6a8094f88fe5", "/images/lovable-girls-cover.jpg"],
  ["b75fb348-9b51-4696-8c13-a5835164bb0f", "/images/lovable-grace-1.jpg"],
  ["051f6e0f-2b44-4096-90b0-52b2dde04a25", "/images/lovable-grace-2.jpg"],
  ["8f9d0cea-ea7d-45c5-bd16-5c68e2801e0d", "/images/lovable-grace-cover.png"],
  ["43b5f513-6081-4e2a-bd54-d8f5254938c1", "/images/lovable-grace-organizer.jpg"],
  ["fbbc9830-d59a-4be8-8f0e-59007b610fee", "/images/lovable-grayson-1.jpg"],
  ["fe838565-7f5e-417d-b851-b42e679c237c", "/images/lovable-grayson-2.jpg"],
  ["cf235707-4a53-4573-827f-c7981022b48d", "/images/lovable-grayson-3.jpg"],
  ["b65e46eb-fc91-4818-bc35-c3d9b7f123ce", "/images/lovable-grayson-cover.jpg"],
  ["caf2aacc-5af2-4f12-bffe-472dd7a32834", "/images/lovable-heart-1.jpg"],
  ["b9fe642a-bf93-45a5-85b1-ee349b685498", "/images/lovable-heart-cover.jpg"],
  ["8ddb08d0-d499-4a29-95ff-c42518ceb8cb", "/images/lovable-jessica-cover.jpg"],
  ["570f83c9-d3be-4535-99b4-e1267ae985e5", "/images/lovable-jessica-organizer.jpg"],
  ["d28a3ec3-cc3d-4231-8cfc-d74ccf6b6c7a", "/images/lovable-kids-hope-1.jpg"],
  ["dcf8d6ec-0e4c-45e1-937d-00fb5280ec7b", "/images/lovable-kids-hope-2.jpg"],
  ["170179f8-2ad8-4e3f-840e-28d2b059c4a4", "/images/lovable-kids-hope-cover.jpg"],
  ["3a379aea-4c7c-4694-bd84-42ef18a80f45", "/images/lovable-kids-hope-organizer.jpg"],
  ["b9be4f11-f00d-43df-ae06-a674adc6de8f", "/images/lovable-lilly-recovered-cover.webp"],
  // Replacement from the original Louis campaign video.
  ["2e11fb1f-4615-4ce9-b751-53c65b95bc5e", "/images/lovable-louis-cover.jpg"],
  ["6f612b22-898c-4a30-ac28-1b04a2d239c6", "/images/lovable-mohammed-1.jpg"],
  ["546d9722-66a5-4122-8ac6-89cbc269bf1a", "/images/lovable-mohammed-2.jpg"],
  ["e4d5bac7-41bd-45e1-911f-e0f5ca6f11d5", "/images/lovable-mohammed-3.jpg"],
  ["87e5200e-1d28-47ab-afe8-74c0020645e1", "/images/lovable-mohammed-cover.png"],
  ["2772f2ac-94f6-4549-b70f-a8734e071ed8", "/images/lovable-mum-cover.png"],
  ["fa379f1c-54e5-4ffa-b874-bafeb122e0ee", "/images/lovable-nathan-1.jpg"],
  ["d58c3967-fe7a-476f-9c05-7798acd2617d", "/images/lovable-nathan-2.webp"],
  ["da46506b-5b74-447b-9875-08e4b27a4982", "/images/lovable-nathan-3.jpg"],
  ["35657eae-0413-44e1-9b8b-71fc389fd14f", "/images/lovable-nathan-cover.jpg"],
  ["1b92cf9e-2b07-4036-a529-c32e27f3e7e5", "/images/lovable-prosthetic-leg-1.jpg"],
  ["47fe97c6-12fa-453d-ac27-16af4b6c0c5e", "/images/lovable-prosthetic-leg-2.jpg"],
  ["7b5993ec-4ae0-462c-9d9a-77625d2f2eeb", "/images/lovable-prosthetic-leg-cover.png"],
  ["e80b1c4d-dd6c-4367-8cf5-9198a9393162", "/images/lovable-prosthetic-leg-organizer.jpg"],
  ["96240f01-7852-4a15-b55f-36daaba1afcb", "/images/lovable-talia-1.jpg"],
  ["e43f8a19-a3af-4feb-a817-c097d1b6eb18", "/images/lovable-talia-2.jpg"],
  ["07bcd7d6-d8bd-4d52-92c1-7a2eb3bbd392", "/images/lovable-talia-3.jpg"],
  ["2804e1ea-aa41-481c-a80d-a636f8d2258c", "/images/lovable-talia-4.jpg"],
  ["9fd366ad-c7db-4375-bed4-5aa73b48cbb5", "/images/lovable-talia-5.jpg"],
  ["810d3309-0662-453d-9704-0020ae5b9290", "/images/lovable-talia-cover.jpg"],
  ["82ac0904-17cb-4635-a485-4f5c22401cba", "/images/lovable-talia-organizer.jpg"],
  ["aa070bd0-029c-4ad0-93b8-dfa9771e4092", "/images/lovable-venus-cover.jpg"],
  ["9ea954c2-ed9e-44f9-a857-3ff86d551c26", "/images/lovable-victoria-cover.jpg"],
  ["48062c03-0484-490a-9db6-5f5b4a47f5b4", "/images/lovable-victoria-organizer.jpg"],
  ["4a0ebee2-f208-41ea-9141-720fb787517b", "/images/lovable-walk-again-cover.jpg"],
  ["87e75aec-e697-4848-95c5-f15ca8884337", "/images/lovable-wyatt-gofundme-1.jpeg"],
  ["e46acaf2-cb7e-4847-acfd-86e30bc5a193", "/images/lovable-wyatt-gofundme-2.jpeg"],
  ["585e0603-5b64-4da2-9386-47f33798db01", "/images/lovable-wyatt-gofundme-3.jpeg"],
  ["601660fc-ec9c-4550-ae40-275c9264f376", "/images/lovable-wyatt-gofundme-cover.png"],
  ["9f46e7e8-aa49-43b9-8066-a51b4c38546d", "/images/lovable-zach-hospital-gallery.png"],
  ["2549bbbb-1fad-499a-8fd4-19f0c050df8c", "/images/lovable-zach-restored-cover.png"],
]);

export function publicCampaignImage(src: string): string {
  const assetRoot = [projectAssetRoot, lovableAssetRoot, legacyAssetRoot].find((root) => src.startsWith(root));
  if (!assetRoot) return src;
  const [assetId] = src.slice(assetRoot.length).split("/", 1);
  return migratedPhotos.get(assetId) ?? src;
}

/** Legacy pointers are retained for future byte recovery, but this host is known unavailable. */
export function isUnavailableCampaignImage(src?: string): boolean {
  return !src || src.startsWith("https://hopeful-campaigns-hub.lovable.app/");
}

export function campaignSocialImage(src?: string): { property: string; content: string }[] {
  if (!src || isUnavailableCampaignImage(src)) return [];
  const imageUrl = src.startsWith(migratedPhotoPrefix) ? new URL(src, brand.domain).href : src;
  return [{ property: "og:image", content: imageUrl }];
}
