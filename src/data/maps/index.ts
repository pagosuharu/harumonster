/**
 * マップの いちらん。
 * あたらしい マップを つくったら ここに たすだけで つかえます。
 */

import type { MapData } from '../../types';
import { hajimeVillage } from './hajimeVillage';
import { playerHouse } from './playerHouse';
import { haruLab } from './haruLab';
import { route1 } from './route1';
import { komorebiForest } from './komorebiForest';
import { route2 } from './route2';
import { ganzanCity } from './ganzanCity';
import { ganzanCenter } from './ganzanCenter';
import { ganzanShop } from './ganzanShop';
import { ganzanGym } from './ganzanGym';
import {
  route3,
  tsukikageCave,
  route4,
  nagisaCity,
  nagisaCenter,
  nagisaShop,
  nagisaGym,
} from './chapter2';
import {
  route5,
  midoroSwamp,
  kuroganeCity,
  kuroganeCenter,
  kuroganeShop,
  kuroganeGym,
} from './chapter3';
import {
  route6,
  kazenakiPass,
  shiroganeMountain,
  yukishiroVillage,
  yukishiroCenter,
  yukishiroShop,
  yukishiroGym,
} from './chapter4';
import {
  route7,
  amatsuRuins,
  amatsuCity,
  amatsuCenter,
  amatsuShop,
  amatsuGym,
  tenrouMountain,
  tsukikageLake,
} from './chapter5';
import {
  astraRoad1,
  astraRoad2,
  leagueGate,
  e4Gouki,
  e4Sajin,
  e4Tsubaki,
  e4Ryugen,
  championRoom,
} from './chapter7';
import { tengaiDou, tengaiDeep } from './chapter8';

export const MAPS: Record<string, MapData> = {
  [hajimeVillage.id]: hajimeVillage,
  [playerHouse.id]: playerHouse,
  [haruLab.id]: haruLab,
  [route1.id]: route1,
  [komorebiForest.id]: komorebiForest,
  [route2.id]: route2,
  [ganzanCity.id]: ganzanCity,
  [ganzanCenter.id]: ganzanCenter,
  [ganzanShop.id]: ganzanShop,
  [ganzanGym.id]: ganzanGym,
  [route3.id]: route3,
  [tsukikageCave.id]: tsukikageCave,
  [route4.id]: route4,
  [nagisaCity.id]: nagisaCity,
  [nagisaCenter.id]: nagisaCenter,
  [nagisaShop.id]: nagisaShop,
  [nagisaGym.id]: nagisaGym,
  [route5.id]: route5,
  [midoroSwamp.id]: midoroSwamp,
  [kuroganeCity.id]: kuroganeCity,
  [kuroganeCenter.id]: kuroganeCenter,
  [kuroganeShop.id]: kuroganeShop,
  [kuroganeGym.id]: kuroganeGym,
  [route6.id]: route6,
  [kazenakiPass.id]: kazenakiPass,
  [shiroganeMountain.id]: shiroganeMountain,
  [yukishiroVillage.id]: yukishiroVillage,
  [yukishiroCenter.id]: yukishiroCenter,
  [yukishiroShop.id]: yukishiroShop,
  [yukishiroGym.id]: yukishiroGym,
  [route7.id]: route7,
  [amatsuRuins.id]: amatsuRuins,
  [amatsuCity.id]: amatsuCity,
  [amatsuCenter.id]: amatsuCenter,
  [amatsuShop.id]: amatsuShop,
  [amatsuGym.id]: amatsuGym,
  [tenrouMountain.id]: tenrouMountain,
  [tsukikageLake.id]: tsukikageLake,
  [astraRoad1.id]: astraRoad1,
  [astraRoad2.id]: astraRoad2,
  [leagueGate.id]: leagueGate,
  [e4Gouki.id]: e4Gouki,
  [e4Sajin.id]: e4Sajin,
  [e4Tsubaki.id]: e4Tsubaki,
  [e4Ryugen.id]: e4Ryugen,
  [championRoom.id]: championRoom,
  [tengaiDou.id]: tengaiDou,
  [tengaiDeep.id]: tengaiDeep,
};

export function getMap(id: string): MapData {
  const m = MAPS[id];
  if (!m) throw new Error(`マップが みつかりません: ${id}`);
  return m;
}
