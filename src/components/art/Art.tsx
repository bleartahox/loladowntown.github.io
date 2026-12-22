import type { ArtKey } from "@/types/content";
import { ArchScene } from "./ArchScene";
import { DoorScene } from "./DoorScene";
import { CocktailScene } from "./CocktailScene";
import { FoodScene } from "./FoodScene";
import { CheckerScene, MosaicScene, SpeakerScene, TakeawayScene } from "./DetailScenes";
import { EventPosterArt } from "./EventPosterArt";

export function Art({ name }: { name: ArtKey }) {
  switch (name) {
    case "arch-day":
      return <ArchScene variant="day" />;
    case "arch-night":
      return <ArchScene variant="night" />;
    case "door-day":
      return <DoorScene variant="day" />;
    case "door-night":
      return <DoorScene variant="night" />;
    case "cocktail-pink":
      return <CocktailScene variant="pink" />;
    case "cocktail-red":
      return <CocktailScene variant="red" />;
    case "food-flash":
      return <FoodScene variant="flash" />;
    case "food-brunch":
      return <FoodScene variant="brunch" />;
    case "food-plate":
      return <FoodScene variant="plate" />;
    case "mosaic":
      return <MosaicScene />;
    case "speaker":
      return <SpeakerScene />;
    case "takeaway":
      return <TakeawayScene />;
    case "event-sax":
      return <EventPosterArt variant="sax" />;
    case "event-dj":
      return <EventPosterArt variant="dj" />;
    case "event-live":
      return <EventPosterArt variant="live" />;
    case "checker":
    default:
      return <CheckerScene />;
  }
}
