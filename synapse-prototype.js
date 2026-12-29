
    (function () {
      const ACTIONS_PER_TURN = 8;
      const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      const UNIT_DEFS = [
        { id: 'u1', type: 'medic', icon: 'M', label: 'Medic 1', range: 2, canMitigate: ['medic'], ability: 'Stabilizes medical needs. Range 2.' },
        { id: 'u2', type: 'medic', icon: 'M', label: 'Medic 2', range: 2, canMitigate: ['medic'], ability: 'Stabilizes medical needs. Range 2.' },
        { id: 'u3', type: 'sar', icon: 'S', label: 'SAR 1', range: 2, canMitigate: ['sar'], ability: 'Rescue/search in hazardous zones. Range 2.' },
        { id: 'u4', type: 'fire', icon: 'F', label: 'Fire/Contain 1', range: 2, canMitigate: ['fire'], ability: 'Contains fire, chemical and infrastructure hazards. Range 2.' },
        { id: 'u5', type: 'logistics', icon: 'L', label: 'Logistics 1', range: 3, canMitigate: ['logistics'], ability: 'Opens routes and delivers supplies. Range 3.' },
        { id: 'u6', type: 'drone', icon: 'D', label: 'Drone Scout', range: 4, canMitigate: [], ability: 'Reveals unknown zones + forecasts. Cannot mitigate hazards. Range 4.' },
        { id: 'u7', type: 'sar', icon: 'S', label: 'SAR 2', range: 2, canMitigate: ['sar'], ability: 'Rescue/search in hazardous zones. Range 2.' },
        { id: 'u8', type: 'fire', icon: 'F', label: 'Fire/Contain 2', range: 2, canMitigate: ['fire'], ability: 'Contains fire, chemical and infrastructure hazards. Range 2.' },
        { id: 'u9', type: 'logistics', icon: 'L', label: 'Logistics 2', range: 3, canMitigate: ['logistics'], ability: 'Opens routes and delivers supplies. Range 3.' },
        { id: 'u10', type: 'drone', icon: 'D', label: 'Drone Scout 2', range: 4, canMitigate: [], ability: 'Reveals unknown zones + forecasts. Cannot mitigate hazards. Range 4.' }
      ];

      const SCENARIOS = [
        {
          id: 'flood', name: 'Riverside Flood', icon: '🌊', disaster: 'Flood', level: 'intro', levelLabel: 'Starter',
          tagline: 'River surge threatens a delta town.',
          brief: 'A slow river surge is pushing through Riverside. Hidden hazards sit in the school and the industrial park, and the next eight threat moves decide which neighbourhoods hold.',
          baseId: 'C2',
          starts: { u1: 'A3', u2: null, u3: null, u4: 'B1', u5: 'C2', u6: null },
          zones: [
            { id: 'A1', row: 0, col: 0, name: 'Riverside', status: 'at-risk', revealed: true, hazard: 'River level rising; low-lying homes exposed.', needs: ['sar', 'logistics'], forecast: 'Flood surge likely next turn.' },
            { id: 'A2', row: 0, col: 1, name: 'Town Center', status: 'stable', revealed: true, hazard: 'Traffic congestion slowing evacuation.', needs: ['logistics'], forecast: 'May become congested if the highway fails.' },
            { id: 'A3', row: 0, col: 2, name: 'Hospital', status: 'stable', revealed: true, hazard: 'Operational, but receiving new patients.', needs: ['medic'], forecast: 'Patient load may spike after the surge.' },
            { id: 'B1', row: 1, col: 0, name: 'Bridge', status: 'at-risk', revealed: true, hazard: 'Water overtopping the access route.', needs: ['fire', 'logistics'], forecast: 'Access route may fail next turn.' },
            { id: 'B2', row: 1, col: 1, name: 'School', status: 'at-risk', revealed: false, hazard: 'No field report yet. Possible shelter-in-place.', needs: ['sar', 'medic'], forecast: 'Unconfirmed reports of trapped occupants.' },
            { id: 'B3', row: 1, col: 2, name: 'Suburb North', status: 'stable', revealed: true, hazard: 'Power intermittent; residents sheltering.', needs: ['logistics'], forecast: 'Could be isolated if routes close.' },
            { id: 'C1', row: 2, col: 0, name: 'Industrial Park', status: 'at-risk', revealed: false, hazard: 'Unconfirmed chemical storage risk.', needs: ['fire'], forecast: 'Possible chemical leak if not contained.' },
            { id: 'C2', row: 2, col: 1, name: 'Emergency Shelter', status: 'stable', revealed: true, hazard: 'Supplies adequate for now.', needs: ['medic', 'logistics'], forecast: 'Overcrowding likely as evacuations rise.' },
            { id: 'C3', row: 2, col: 2, name: 'Highway Junction', status: 'at-risk', revealed: true, hazard: 'Main supply route at risk of closure.', needs: ['logistics', 'fire'], forecast: 'Route closure likely next turn.' }
          ],
          threats: [
            {
              name: 'River surge', note: 'River surge hits Riverside and the bridge access route.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'River surge: homes flooding. Immediate evacuation needed.', forecast: 'Containment will fail without rescue/logistics.', needs: ['sar', 'logistics'] },
                { zoneId: 'B1', escalateTo: 'at-risk', hazard: 'Bridge approach flooded; access degrading.', forecast: 'May become critical if the route is not secured.', needs: ['fire', 'logistics'] },
                { zoneId: 'B2', reveal: true, escalateTo: 'at-risk', hazard: 'Field report: school shelter losing its access road.', forecast: 'Occupants may need rescue/medical support.', needs: ['sar', 'medic'] }
              ]
            },
            {
              name: 'Route failure', note: 'Routes fail and a new industrial risk is reported.',
              events: [
                { zoneId: 'C3', escalateTo: 'critical', hazard: 'Highway junction blocked by floodwater. Supply route cut.', forecast: 'Isolation will worsen without logistics/fire response.', needs: ['logistics', 'fire'] },
                { zoneId: 'B3', escalateTo: 'at-risk', hazard: 'Suburb North isolated by rising water.', forecast: 'Supply shortage likely next turn.', needs: ['logistics', 'sar'] },
                { zoneId: 'C1', reveal: true, escalateTo: 'at-risk', hazard: 'Industrial Park report: chemical runoff risk rising.', forecast: 'Leak likely if not contained.', needs: ['fire'] }
              ]
            },
            {
              name: 'Secondary impacts', note: 'Secondary impacts stress the shelter, industry and town center.',
              events: [
                { zoneId: 'C2', escalateTo: 'at-risk', hazard: 'Shelter overcrowding; medical and supply demand spikes.', forecast: 'Critical without medic/logistics support.', needs: ['medic', 'logistics'] },
                { zoneId: 'C1', escalateTo: 'critical', hazard: 'Chemical leak confirmed. Containment required now.', forecast: 'Spread will continue without a fire/containment unit.', needs: ['fire'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Town Center gridlock blocking ambulances.', forecast: 'Medical delays likely without logistics.', needs: ['logistics', 'medic'] }
              ]
            },
            {
              name: 'Levee overtopping', note: 'The levee overtops and water reaches the school and the hospital.',
              events: [
                { zoneId: 'B2', escalateTo: 'critical', hazard: 'School shelter flooding; occupants cut off on the upper floor.', forecast: 'Rescue and medical support required now.', needs: ['sar', 'medic'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'Hospital taking flood patients; intake corridor wet.', forecast: 'Patient load spikes without medic support.', needs: ['medic'] },
                { zoneId: 'B3', escalateTo: 'at-risk', hazard: 'Suburb North cut off as local roads go under.', forecast: 'Isolation without logistics resupply.', needs: ['logistics'] }
              ]
            },
            {
              name: 'Grid failure', note: 'Power fails across the north bank and the suburb goes dark.',
              events: [
                { zoneId: 'B3', escalateTo: 'critical', hazard: 'Suburb North without power; residents in dark basements.', forecast: 'Rescue risk without logistics restoring supply.', needs: ['logistics'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Town Center signals out; evacuation traffic gridlocked.', forecast: 'Congestion worsens without logistics.', needs: ['logistics'] },
                { zoneId: 'C2', escalateTo: 'at-risk', hazard: 'Emergency Shelter on backup power; food stores cooling.', forecast: 'Medical and supply demand rising.', needs: ['medic', 'logistics'] }
              ]
            },
            {
              name: 'Shelter crisis', note: 'Evacuees flood the shelter and the hospital runs short.',
              events: [
                { zoneId: 'C2', escalateTo: 'critical', hazard: 'Emergency Shelter overcrowded; medical post overwhelmed.', forecast: 'Critical without medic/logistics support.', needs: ['medic', 'logistics'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'Hospital ward flooding; patients moved to upper floors.', forecast: 'Casualty surge without medic cover.', needs: ['medic'] },
                { zoneId: 'B2', escalateTo: 'at-risk', hazard: 'School water rising again; evacuation window shrinking.', forecast: 'Rescue needed if access fails.', needs: ['sar', 'medic'] }
              ]
            },
            {
              name: 'Supply corridor collapse', note: 'The highway junction fails and the industrial park floods deeper.',
              events: [
                { zoneId: 'C3', escalateTo: 'critical', hazard: 'Highway Junction submerged; supply corridor severed.', forecast: 'Isolation unless logistics/fire reopen it.', needs: ['logistics', 'fire'] },
                { zoneId: 'C1', escalateTo: 'at-risk', hazard: 'Industrial Park floodwater mixing with chemical drums.', forecast: 'Leak risk without fire containment.', needs: ['fire'] },
                { zoneId: 'A1', escalateTo: 'at-risk', hazard: 'Riverside second surge pushing through low streets.', forecast: 'Evacuation pressure without sar/logistics.', needs: ['sar', 'logistics'] }
              ]
            },
            {
              name: 'Final surge', note: 'One last surge hits Riverside and the bridge access.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'Riverside overwhelmed; rooftop rescues underway.', forecast: 'Rescue and logistics must hold the line.', needs: ['sar', 'logistics'] },
                { zoneId: 'B1', escalateTo: 'critical', hazard: 'Bridge approach washed out; access lost.', forecast: 'Containment and routes fail without fire/logistics.', needs: ['fire', 'logistics'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'Hospital backup generator failing under load.', forecast: 'Medical cover critical without a medic.', needs: ['medic'] }
              ]
            }
          ]
        },
        {
          id: 'quake', name: 'Aftershock: Quake City', icon: '🏚️', disaster: 'Earthquake', level: 'standard', levelLabel: 'Standard',
          tagline: 'Aftershocks shake a wounded city.',
          brief: 'The first quake already broke the city. Aftershocks now threaten the apartment block, the ring road and a chemical warehouse — rescue and containment must move together.',
          baseId: 'C2',
          starts: { u1: 'A3', u2: null, u3: null, u4: 'B1', u5: 'C2', u6: null },
          zones: [
            { id: 'A1', row: 0, col: 0, name: 'Apartment Block', status: 'at-risk', revealed: true, hazard: 'Cracked facade; residents trapped on upper floors.', needs: ['sar', 'fire'], forecast: 'Aftershock may bring partial collapse.' },
            { id: 'A2', row: 0, col: 1, name: 'Metro Station', status: 'stable', revealed: true, hazard: 'Trains halted; evacuation routes jammed.', needs: ['logistics', 'sar'], forecast: 'Aftershock could trap commuters.' },
            { id: 'A3', row: 0, col: 2, name: "Children's Hospital", status: 'stable', revealed: true, hazard: 'Overflowing with injured; backup power low.', needs: ['medic'], forecast: 'Casualty surge likely after the next shock.' },
            { id: 'B1', row: 1, col: 0, name: 'Old Town', status: 'at-risk', revealed: true, hazard: 'Gas smell under collapsed shops.', needs: ['fire', 'sar'], forecast: 'Gas leak could turn into a fire.' },
            { id: 'B2', row: 1, col: 1, name: 'Central School', status: 'at-risk', revealed: false, hazard: 'No field report yet; used as a shelter.', needs: ['medic', 'sar'], forecast: 'Possible trapped students.' },
            { id: 'B3', row: 1, col: 2, name: 'Power Substation', status: 'stable', revealed: true, hazard: 'Lines down; grid unstable.', needs: ['fire', 'logistics'], forecast: 'Could trip hospital and shelter power.' },
            { id: 'C1', row: 2, col: 0, name: 'Harbor Warehouse', status: 'at-risk', revealed: false, hazard: 'Unconfirmed chemical barrels inside.', needs: ['fire'], forecast: 'Fire risk if sparks reach the stock.' },
            { id: 'C2', row: 2, col: 1, name: 'Triage Camp', status: 'stable', revealed: true, hazard: 'Field medics treating walk-ins.', needs: ['medic', 'logistics'], forecast: 'Overwhelmed if the hospital fails.' },
            { id: 'C3', row: 2, col: 2, name: 'Ring Road Overpass', status: 'at-risk', revealed: true, hazard: 'Cracks on the approach ramp; one lane blocked.', needs: ['logistics', 'fire'], forecast: 'Closure likely after the next shock.' }
          ],
          threats: [
            {
              name: 'Apartment collapse', note: 'A strong aftershock collapses part of the apartment block.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'Apartment Block partially collapsed; residents trapped.', forecast: 'Rescue and containment needed now.', needs: ['sar', 'fire'] },
                { zoneId: 'B1', escalateTo: 'at-risk', hazard: 'Gas main sheared; leak spreading through Old Town.', forecast: 'Ignition risk; containment needed.', needs: ['fire', 'sar'] },
                { zoneId: 'B2', reveal: true, escalateTo: 'at-risk', hazard: 'Field report: students sheltering under desks, minor injuries.', forecast: 'Needs rescue and medical triage.', needs: ['medic', 'sar'] }
              ]
            },
            {
              name: 'Grid and route failure', note: 'The substation trips and the ring road buckles.',
              events: [
                { zoneId: 'C3', escalateTo: 'critical', hazard: 'Ring Road Overpass approach buckled; supply corridor cut.', forecast: 'Isolation unless logistics/fire reopen the route.', needs: ['logistics', 'fire'] },
                { zoneId: 'B3', escalateTo: 'at-risk', hazard: 'Power substation tripped; hospital running on backup.', forecast: 'Grid failure will spread without fire/logistics.', needs: ['fire', 'logistics'] },
                { zoneId: 'C1', reveal: true, escalateTo: 'at-risk', hazard: 'Warehouse report: chemical barrels toppled, vapour rising.', forecast: 'Fire containment needed.', needs: ['fire'] }
              ]
            },
            {
              name: 'Secondary collapse', note: 'Secondary collapses trap commuters and flood the triage camp.',
              events: [
                { zoneId: 'C2', escalateTo: 'at-risk', hazard: 'Triage camp overcrowded; medical supplies running short.', forecast: 'Critical without medic/logistics support.', needs: ['medic', 'logistics'] },
                { zoneId: 'C1', escalateTo: 'critical', hazard: 'Chemical fire risk rising at Harbor Warehouse.', forecast: 'Containment required now.', needs: ['fire'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Metro station evacuation routes jammed.', forecast: 'Commuters stranded without logistics/sar.', needs: ['logistics', 'sar'] }
              ]
            },
            {
              name: 'Aftershock swarm', note: 'A swarm of aftershocks shakes the old town and the metro.',
              events: [
                { zoneId: 'B1', escalateTo: 'critical', hazard: 'Old Town gas lines burst; fire spreading under rubble.', forecast: 'Containment and rescue needed now.', needs: ['fire', 'sar'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Metro Station ceiling sagging; evacuation halted.', forecast: 'Commuters trapped without logistics/sar.', needs: ['logistics', 'sar'] },
                { zoneId: 'B2', escalateTo: 'at-risk', hazard: 'Central School walls cracking; shelter moving to the yard.', forecast: 'Injuries rising without medic/sar.', needs: ['medic', 'sar'] }
              ]
            },
            {
              name: 'Hospital pressure', note: "The children's hospital overflows after the swarm.",
              events: [
                { zoneId: 'A3', escalateTo: 'critical', hazard: 'Childrens Hospital wards flooded with casualties; backup power failing.', forecast: 'Medical cover critical without a medic.', needs: ['medic'] },
                { zoneId: 'C2', escalateTo: 'at-risk', hazard: 'Triage Camp spilling past capacity onto the road.', forecast: 'Critical without medic/logistics.', needs: ['medic', 'logistics'] },
                { zoneId: 'A1', escalateTo: 'at-risk', hazard: 'Apartment Block dust cloud; secondary collapse risk.', forecast: 'Rescue pressure without sar/fire.', needs: ['sar', 'fire'] }
              ]
            },
            {
              name: 'Substation cascade', note: 'The substation cascade blackouts the ring road.',
              events: [
                { zoneId: 'B3', escalateTo: 'critical', hazard: 'Power Substation transformer fire; grid collapsing.', forecast: 'Containment required; routes need logistics.', needs: ['fire', 'logistics'] },
                { zoneId: 'C3', escalateTo: 'at-risk', hazard: 'Ring Road Overpass in darkness; debris unmarked.', forecast: 'Closure risk without logistics/fire.', needs: ['logistics', 'fire'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'Hospital on generator only; one circuit left.', forecast: 'Outage will drop the hospital without fire/logistics.', needs: ['fire', 'logistics'] }
              ]
            },
            {
              name: 'Harbor ignition', note: 'Vapours at the harbor warehouse ignite; fire spreads.',
              events: [
                { zoneId: 'C1', escalateTo: 'critical', hazard: 'Harbor Warehouse chemical fire burning out of control.', forecast: 'Containment required now.', needs: ['fire'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Smoke closing the metro evacuation exits.', forecast: 'Stranded commuters without logistics/sar.', needs: ['logistics', 'sar'] },
                { zoneId: 'C2', escalateTo: 'at-risk', hazard: 'Triage Camp downwind of the harbor fire.', forecast: 'Smoke casualties without medic/logistics.', needs: ['medic', 'logistics'] }
              ]
            },
            {
              name: 'Major aftershock', note: 'A major aftershock finishes what the first quake started.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'Apartment Block full collapse; survivors buried.', forecast: 'Rescue and containment required immediately.', needs: ['sar', 'fire'] },
                { zoneId: 'C3', escalateTo: 'critical', hazard: 'Ring Road Overpass span drops; corridor gone.', forecast: 'Isolation unless logistics/fire find a route.', needs: ['logistics', 'fire'] },
                { zoneId: 'B2', escalateTo: 'at-risk', hazard: 'Central School yard crowded; injuries piling up.', forecast: 'Triage needed without medic/sar.', needs: ['medic', 'sar'] }
              ]
            }
          ]
        },
        {
          id: 'cyclone', name: 'Cyclone Landfall', icon: '🌀', disaster: 'Cyclone', level: 'standard', levelLabel: 'Standard',
          tagline: 'Storm surge and peak winds hit the coast.',
          brief: 'A cyclone is making landfall on a densely populated coast. Hidden grid and fuel hazards sit behind the storm front, while the surge cuts off the harbor and beachfront.',
          baseId: 'C2',
          starts: { u1: 'A3', u2: null, u3: 'B1', u4: 'C3', u5: null, u6: null },
          zones: [
            { id: 'A1', row: 0, col: 0, name: 'Fishing Harbor', status: 'at-risk', revealed: true, hazard: 'Storm surge tearing boats from moorings; crews missing.', needs: ['sar', 'logistics'], forecast: 'Surge will sweep the harbor next.' },
            { id: 'A2', row: 0, col: 1, name: 'Coastal Highway', status: 'at-risk', revealed: true, hazard: 'Debris and flooding blocking evacuations.', needs: ['logistics', 'fire'], forecast: 'Highway may close completely.' },
            { id: 'A3', row: 0, col: 2, name: 'District Hospital', status: 'stable', revealed: true, hazard: 'Operating on generator; roof leaking.', needs: ['medic', 'logistics'], forecast: 'Casualty surge as winds peak.' },
            { id: 'B1', row: 1, col: 0, name: 'Beachfront Homes', status: 'at-risk', revealed: true, hazard: 'Low-lying homes taking water; families on roofs.', needs: ['sar', 'medic'], forecast: 'Evacuation window is closing.' },
            { id: 'B2', row: 1, col: 1, name: 'Power Grid Yard', status: 'at-risk', revealed: false, hazard: 'No field report yet; switchyard flooding suspected.', needs: ['fire', 'logistics'], forecast: 'Blackout could hit hospital and shelter.' },
            { id: 'B3', row: 1, col: 2, name: 'Community Center', status: 'stable', revealed: true, hazard: 'Elderly residents sheltering; windows rattling.', needs: ['sar', 'medic'], forecast: 'Roof damage likely at peak winds.' },
            { id: 'C1', row: 2, col: 0, name: 'Fuel Depot', status: 'at-risk', revealed: false, hazard: 'No confirmed report; tank farm near the dock road.', needs: ['fire'], forecast: 'Leak risk if storm damage spreads.' },
            { id: 'C2', row: 2, col: 1, name: 'Cyclone Shelter', status: 'stable', revealed: true, hazard: 'Packed with evacuees; supplies holding.', needs: ['medic', 'logistics'], forecast: 'Overcrowding once landfall hits.' },
            { id: 'C3', row: 2, col: 2, name: 'Inland Bridge', status: 'at-risk', revealed: true, hazard: 'Debris piling against pylons; route stressed.', needs: ['logistics', 'fire'], forecast: 'Bridge may close, cutting the supply line.' }
          ],
          threats: [
            {
              name: 'Storm surge', note: 'The storm surge slams the harbor and the beachfront.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'Storm surge floods the harbor; crews stranded on the breakwater.', forecast: 'Immediate rescue and route support needed.', needs: ['sar', 'logistics'] },
                { zoneId: 'B1', escalateTo: 'at-risk', hazard: 'Waves breach the sea wall; families trapped on rooftops.', forecast: 'Rescue and medical support needed.', needs: ['sar', 'medic'] },
                { zoneId: 'B2', reveal: true, escalateTo: 'at-risk', hazard: 'Field report: transformer arcing in the flooded switchyard.', forecast: 'Grid failure could cut hospital power.', needs: ['fire', 'logistics'] }
              ]
            },
            {
              name: 'Peak winds', note: 'Peak winds buckle the bridge and tear roofs off.',
              events: [
                { zoneId: 'C3', escalateTo: 'critical', hazard: 'Inland Bridge deck buckled by debris; supply line cut.', forecast: 'Isolation unless logistics/fire reopen the route.', needs: ['logistics', 'fire'] },
                { zoneId: 'B3', escalateTo: 'at-risk', hazard: 'Community Center roof torn; elderly need evacuation.', forecast: 'Casualties likely without rescue/medical.', needs: ['sar', 'medic'] },
                { zoneId: 'C1', reveal: true, escalateTo: 'at-risk', hazard: 'Fuel depot report: tank valve leaking near the dock road.', forecast: 'Fire risk if ignition occurs.', needs: ['fire'] }
              ]
            },
            {
              name: 'Landfall aftermath', note: 'Landfall floods the highway and ignites the fuel depot.',
              events: [
                { zoneId: 'C2', escalateTo: 'at-risk', hazard: 'Cyclone shelter overcrowded; medical supplies running low.', forecast: 'Critical without medic/logistics.', needs: ['medic', 'logistics'] },
                { zoneId: 'C1', escalateTo: 'critical', hazard: 'Fuel depot leak ignites; fire spreading toward the shelter.', forecast: 'Containment required now.', needs: ['fire'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Coastal Highway flooded and clogged with debris.', forecast: 'Evacuation route lost without logistics/fire.', needs: ['logistics', 'fire'] }
              ]
            },
            {
              name: 'Eye wall', note: 'The eye wall hits the coast; the harbor and highway take the worst.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'Fishing Harbor destroyed; crews clinging to the breakwater.', forecast: 'Rescue and logistics required immediately.', needs: ['sar', 'logistics'] },
                { zoneId: 'A2', escalateTo: 'critical', hazard: 'Coastal Highway buried under surge debris; evacuation stopped.', forecast: 'Route reopening needs logistics/fire.', needs: ['logistics', 'fire'] },
                { zoneId: 'B1', escalateTo: 'at-risk', hazard: 'Beachfront Homes second breach; families on upper roofs.', forecast: 'Rescue window closing without sar/medic.', needs: ['sar', 'medic'] }
              ]
            },
            {
              name: 'Grid blackout', note: 'The grid yard floods completely and the hospital drops to generator.',
              events: [
                { zoneId: 'B2', escalateTo: 'critical', hazard: 'Power Grid Yard submerged; switchgear shorting.', forecast: 'Blackout spreads without fire/logistics.', needs: ['fire', 'logistics'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'District Hospital on one generator; lights flickering.', forecast: 'Ward failures without medic/logistics.', needs: ['medic', 'logistics'] },
                { zoneId: 'C2', escalateTo: 'at-risk', hazard: 'Cyclone Shelter dark; corridors lit by torches.', forecast: 'Overcrowding risk without medic/logistics.', needs: ['medic', 'logistics'] }
              ]
            },
            {
              name: 'Shelter strain', note: 'The shelter roof leaks and the community center floods.',
              events: [
                { zoneId: 'C2', escalateTo: 'critical', hazard: 'Cyclone Shelter roof section collapses into the hall.', forecast: 'Critical without medic/logistics support.', needs: ['medic', 'logistics'] },
                { zoneId: 'B3', escalateTo: 'at-risk', hazard: 'Community Center waist-deep water; elderly stranded.', forecast: 'Evacuation needs sar/medic.', needs: ['sar', 'medic'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'District Hospital intake corridor flooded.', forecast: 'Casualties pile up without medic.', needs: ['medic'] }
              ]
            },
            {
              name: 'Fuel fire', note: 'The fuel depot fire spreads toward the dock road.',
              events: [
                { zoneId: 'C1', escalateTo: 'critical', hazard: 'Fuel Depot tank farm ablaze; radiant heat across the road.', forecast: 'Containment required now.', needs: ['fire'] },
                { zoneId: 'C3', escalateTo: 'at-risk', hazard: 'Inland Bridge heat-warped; supply line wavering.', forecast: 'Isolation without logistics/fire.', needs: ['logistics', 'fire'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Coastal Highway closed by smoke from the depot.', forecast: 'Evacuation stalled without logistics.', needs: ['logistics'] }
              ]
            },
            {
              name: 'Storm exit', note: 'The storm finally exits, leaving a critical rescue backlog.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'Harbor surge peak; breakwater overwhelmed.', forecast: 'Rescue boats and routes needed now.', needs: ['sar', 'logistics'] },
                { zoneId: 'B1', escalateTo: 'critical', hazard: 'Beachfront Homes fully inundated; roof rescues only.', forecast: 'Rescue and medical cover critical.', needs: ['sar', 'medic'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'District generator fuel running low.', forecast: 'Hospital fails without logistics/medic.', needs: ['medic', 'logistics'] }
              ]
            }
          ]
        },
        {
          id: 'wildfire', name: 'Wildfire Ridge', icon: '🔥', disaster: 'Wildfire', level: 'hard', levelLabel: 'Hard',
          tagline: 'Wind-driven fire closes in on a mountain town.',
          brief: 'A wind-driven wildfire is climbing toward towns and critical infrastructure. Spot fires and a hidden fuel farm can turn a contained burn into a ridge-wide emergency.',
          baseId: 'C2',
          starts: { u1: 'A3', u2: null, u3: 'A1', u4: 'B1', u5: null, u6: null },
          zones: [
            { id: 'A1', row: 0, col: 0, name: 'Pine Ridge', status: 'at-risk', revealed: true, hazard: 'Wind-driven fire climbing the ridge.', needs: ['fire', 'sar'], forecast: 'Fire may crown and jump the containment line.' },
            { id: 'A2', row: 0, col: 1, name: 'Ranger Lookout', status: 'stable', revealed: true, hazard: 'Crews coordinating from the tower; radio weak.', needs: ['logistics', 'fire'], forecast: 'Fuel and water resupply critical.' },
            { id: 'A3', row: 0, col: 2, name: 'Hilltop Hospital', status: 'stable', revealed: true, hazard: 'Smoke ward filling; power steady.', needs: ['medic'], forecast: 'Respiratory cases surge as smoke thickens.' },
            { id: 'B1', row: 1, col: 0, name: 'Cedar Village', status: 'at-risk', revealed: true, hazard: 'Embers falling on roofs; some residents refuse to leave.', needs: ['sar', 'fire'], forecast: 'Evacuation must finish before the fire arrives.' },
            { id: 'B2', row: 1, col: 1, name: 'Pipeline Junction', status: 'at-risk', revealed: false, hazard: 'No field report yet; an alarm was heard near the pump station.', needs: ['fire', 'logistics'], forecast: 'Valve fire could cut the escape route.' },
            { id: 'B3', row: 1, col: 2, name: 'Valley Ranch', status: 'stable', revealed: true, hazard: 'Livestock cut off; water troughs dry.', needs: ['logistics', 'sar'], forecast: 'Could be isolated if the ridge road closes.' },
            { id: 'C1', row: 2, col: 0, name: 'Fuel Farm', status: 'at-risk', revealed: false, hazard: 'No confirmed report; brush fire nearing the storage tanks.', needs: ['fire'], forecast: 'Tank fire if embers reach it.' },
            { id: 'C2', row: 2, col: 1, name: 'Evacuation Camp', status: 'stable', revealed: true, hazard: 'Families arriving; triage tent busy.', needs: ['medic', 'logistics'], forecast: 'Smoke caseload rising.' },
            { id: 'C3', row: 2, col: 2, name: 'Ridge Road', status: 'at-risk', revealed: true, hazard: 'Fallen tree and flames edging onto the only exit route.', needs: ['logistics', 'fire'], forecast: 'Exit route may be cut.' }
          ],
          threats: [
            {
              name: 'Wind shift', note: 'A sudden wind shift drives the fire into Pine Ridge and Cedar Village.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'Pine Ridge engulfed; residents trapped on the ridge road.', forecast: 'Rescue and containment needed immediately.', needs: ['fire', 'sar'] },
                { zoneId: 'B1', escalateTo: 'at-risk', hazard: 'Cedar Village roofs igniting from embers.', forecast: 'Rescue and containment needed.', needs: ['sar', 'fire'] },
                { zoneId: 'B2', reveal: true, escalateTo: 'at-risk', hazard: 'Field report: pump station leaking gas near the fire line.', forecast: 'Could escalate into a tank fire.', needs: ['fire', 'logistics'] }
              ]
            },
            {
              name: 'Spot fires', note: 'Spot fires jump the line and threaten the fuel farm.',
              events: [
                { zoneId: 'C3', escalateTo: 'critical', hazard: 'Ridge Road blocked by flames; evacuation route cut.', forecast: 'Evacuees trapped unless logistics/fire clear the route.', needs: ['logistics', 'fire'] },
                { zoneId: 'B3', escalateTo: 'at-risk', hazard: 'Valley Ranch isolated by spot fires.', forecast: 'Supplies and rescue needed.', needs: ['logistics', 'sar'] },
                { zoneId: 'C1', reveal: true, escalateTo: 'at-risk', hazard: 'Fuel Farm report: brush fire approaching the storage tanks.', forecast: 'Fire containment required.', needs: ['fire'] }
              ]
            },
            {
              name: 'Crown fire', note: 'A crown fire closes in on the camp and the lookout.',
              events: [
                { zoneId: 'C2', escalateTo: 'at-risk', hazard: 'Evacuation Camp filling with smoke patients; supplies short.', forecast: 'Critical without medic/logistics.', needs: ['medic', 'logistics'] },
                { zoneId: 'C1', escalateTo: 'critical', hazard: 'Fuel Farm tanks threatened by flames.', forecast: 'Containment required now.', needs: ['fire'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Ranger Lookout cut off from supply lines.', forecast: 'Coordination failing without logistics/fire.', needs: ['logistics', 'fire'] }
              ]
            },
            {
              name: 'Ember storm', note: 'A carpet of embers lands on the village and the pipeline junction.',
              events: [
                { zoneId: 'B1', escalateTo: 'critical', hazard: 'Cedar Village street burning; residents sheltering in the church.', forecast: 'Rescue and containment required now.', needs: ['sar', 'fire'] },
                { zoneId: 'B2', escalateTo: 'critical', hazard: 'Pipeline Junction pump station on fire; gas hissing.', forecast: 'Explosion risk without fire/logistics.', needs: ['fire', 'logistics'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'Hilltop Hospital smoke ward overflowing.', forecast: 'Respiratory cases surge without medic.', needs: ['medic'] }
              ]
            },
            {
              name: 'Ridge run', note: 'The fire runs the ridge road and cuts the ranch off.',
              events: [
                { zoneId: 'C3', escalateTo: 'critical', hazard: 'Ridge Road engulfed; only exit route lost.', forecast: 'Isolation unless logistics/fire cut a line.', needs: ['logistics', 'fire'] },
                { zoneId: 'B3', escalateTo: 'at-risk', hazard: 'Valley Ranch surrounded; livestock trapped.', forecast: 'Rescue and supplies needed.', needs: ['logistics', 'sar'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Ranger Lookout heat approaching the tower.', forecast: 'Coordination lost without logistics/fire.', needs: ['logistics', 'fire'] }
              ]
            },
            {
              name: 'Camp crisis', note: 'Smoke overtakes the evacuation camp.',
              events: [
                { zoneId: 'C2', escalateTo: 'critical', hazard: 'Evacuation Camp in a smoke column; tents evacuating.', forecast: 'Critical without medic/logistics.', needs: ['medic', 'logistics'] },
                { zoneId: 'A3', escalateTo: 'critical', hazard: 'Hilltop Hospital evacuated under smoke; wards offline.', forecast: 'Medical cover critical without a medic.', needs: ['medic'] },
                { zoneId: 'B3', escalateTo: 'at-risk', hazard: 'Valley Ranch road heat-closed in both directions.', forecast: 'Trapped without sar/logistics.', needs: ['sar', 'logistics'] }
              ]
            },
            {
              name: 'Pipeline rupture', note: 'The pipeline junction ruptures; fireballs march toward the fuel farm.',
              events: [
                { zoneId: 'B2', escalateTo: 'critical', hazard: 'Pipeline Junction geyser of flame; escape route radiated.', forecast: 'Fire break needed now.', needs: ['fire', 'logistics'] },
                { zoneId: 'C1', escalateTo: 'critical', hazard: 'Fuel Farm tanks pre-heating; BLEVE risk.', forecast: 'Containment required immediately.', needs: ['fire'] },
                { zoneId: 'A2', escalateTo: 'at-risk', hazard: 'Ranger Lookout radio tower melting; command link failing.', forecast: 'Coordination fails without logistics.', needs: ['logistics'] }
              ]
            },
            {
              name: 'Firebreak stand', note: 'Last stand at the firebreak above the hospital and camp.',
              events: [
                { zoneId: 'A1', escalateTo: 'critical', hazard: 'Pine Ridge crown fire crowning over the firebreak.', forecast: 'Containment and rescue must hold.', needs: ['fire', 'sar'] },
                { zoneId: 'C2', escalateTo: 'critical', hazard: 'Evacuation Camp embers landing between tents.', forecast: 'Critical without medic/logistics cover.', needs: ['medic', 'logistics'] },
                { zoneId: 'A3', escalateTo: 'at-risk', hazard: 'Hilltop Hospital power flickering under grid strain.', forecast: 'Ward failures without medic/fire.', needs: ['medic'] }
              ]
            }
          ]
        }
      ];

      const STORAGE_KEYS = {
        session: 'synapse.session.v1',
        accessLog: 'synapse.accesslog.v1',
        best: 'synapse.best.v1',
        guest: 'synapse.guestcodes.v1'
      };

      let state = null;
      let SCENARIO_INDEX = 0;
      let modalScenarioIndex = 0;
      let currentUser = null;
      let soundEnabled = true;
      let audioCtx = null;
      let missionStarted = false;
      let introPending = true;
      let pendingTokenPops = new Set();
      let lastLogCount = 0;
      let lastRenderedStatus = {};
      let prevMetrics = null;
      let prevPips = null;
      let numberState = {};
      let numberAnimSeq = {};
      let activeAnims = {};
      let overlayTimer = null;
      let lastRenderedScore = null;
      let lastGaugeValue = null;

      function currentScenario() { return SCENARIOS[SCENARIO_INDEX]; }
      function baseZoneId() { return currentScenario().baseId || 'C2'; }
      function reserveBaseLabel() { return 'Reserve (base ' + baseZoneId() + ')'; }

      // ---------- Local persistence (no server, no email) ----------
      function safeStorageGet(key, fallback) {
        try {
          const raw = window.localStorage.getItem(key);
          return raw ? JSON.parse(raw) : fallback;
        } catch (err) { return fallback; }
      }
      function safeStorageSet(key, value) {
        try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (err) { return false; }
      }
      function safeStorageRemove(key) {
        try { window.localStorage.removeItem(key); } catch (err) { /* storage unavailable */ }
      }
      function getBestScores() {
        const b = safeStorageGet(STORAGE_KEYS.best, {});
        return (b && typeof b === 'object') ? b : {};
      }
      function recordBestScore(scenarioId, score) {
        if (typeof score !== 'number' || !isFinite(score)) return;
        const b = getBestScores();
        if (!(scenarioId in b) || score > b[scenarioId]) {
          b[scenarioId] = score;
          safeStorageSet(STORAGE_KEYS.best, b);
        }
      }
      function getAccessLog() {
        const list = safeStorageGet(STORAGE_KEYS.accessLog, []);
        return Array.isArray(list) ? list : [];
      }
      function addAccessLog(event, detail) {
        const entry = {
          at: new Date().toISOString(),
          code: currentUser ? currentUser.code : '—',
          label: currentUser ? currentUser.label : 'Anonymous',
          role: currentUser ? currentUser.role : 'guest',
          event: detail ? (event + ' — ' + detail) : event
        };
        const list = getAccessLog();
        list.unshift(entry);
        if (list.length > 80) list.length = 80;
        safeStorageSet(STORAGE_KEYS.accessLog, list);
        return entry;
      }

      // ---------- State & pure helpers ----------
      function cloneInitial() {
        const sc = currentScenario();
        return {
          scenarioId: sc.id,
          turn: 0,
          actionsLeft: ACTIONS_PER_TURN,
          threatIndex: 0,
          zones: sc.zones.map(z => ({ ...z, needs: [...z.needs], mitigatedTurn: -1, anim: '' })),
          units: UNIT_DEFS.map(u => ({
            ...u,
            canMitigate: [...u.canMitigate],
            zoneId: (sc.starts && Object.prototype.hasOwnProperty.call(sc.starts, u.id)) ? sc.starts[u.id] : null,
            movedTurn: -1
          })),
          selectedUnitId: null,
          selectedZoneId: null,
          score: { stabilized: 0, prevented: 0, intel: 0, impacts: 0, actionsUsed: 0 },
          log: [],
          completedRecorded: false
        };
      }

      function getZone(id) { return state.zones.find(z => z.id === id); }
      function getUnit(id) { return state.units.find(u => u.id === id); }
      function unitsInZone(zoneId) { return state.units.filter(u => u.zoneId === zoneId); }
      function log(msg) { state.log.unshift({ t: 'T' + state.turn, msg }); }
      function zoneStatusLabel(status) { return status === 'at-risk' ? 'At risk' : status.charAt(0).toUpperCase() + status.slice(1); }
      function formatNeed(type) { return ({ medic: 'Medic', sar: 'SAR', fire: 'Fire/Contain', logistics: 'Logistics', drone: 'Drone' })[type] || type; }
      function severity(status) { return status === 'critical' ? 3 : status === 'at-risk' ? 2 : status === 'stable' ? 1 : 0; }
      function statusFromSeverity(n) { return n >= 3 ? 'critical' : n === 2 ? 'at-risk' : 'stable'; }
      function manhattan(a, b) { return Math.abs(a.row - b.row) + Math.abs(a.col - b.col); }
      function isCovered(zone) { return unitsInZone(zone.id).length > 0; }
      function matchingUnits(zone) { if (!zone.revealed) return []; return unitsInZone(zone.id).filter(u => zone.needs.includes(u.type) && u.canMitigate.includes(u.type)); }
      function hasMatchingCoverage(zone) { return matchingUnits(zone).length > 0; }
      function riskPercent(status) { return status === 'critical' ? 100 : status === 'at-risk' ? 58 : status === 'stable' ? 18 : 35; }
      function difficultyClass(level) { return level === 'intro' ? 'intro' : (level === 'hard' ? 'hard' : 'standard'); }

      function canMoveUnit(unit, zone) {
        if (!unit) return { ok: false, reason: 'No unit selected.' };
        if (state.actionsLeft <= 0) return { ok: false, reason: 'No action points left. End turn to get new actions.' };
        if (unit.movedTurn === state.turn) return { ok: false, reason: `${unit.label} already moved this turn.` };
        const from = unit.zoneId ? getZone(unit.zoneId) : null;
        if (!from) {
          const base = getZone(baseZoneId());
          const dist = manhattan(base, zone);
          if (dist > unit.range) return { ok: false, reason: `${unit.label} cannot deploy from reserve to ${zone.name} (distance ${dist}, range ${unit.range}).` };
          return { ok: true, dist };
        }
        const dist = manhattan(from, zone);
        if (dist > unit.range) return { ok: false, reason: `${unit.label} cannot reach ${zone.name} (distance ${dist}, range ${unit.range}). Move closer first.` };
        return { ok: true, dist };
      }

      function recommendedForSelected(zone) {
        const unit = state.selectedUnitId ? getUnit(state.selectedUnitId) : null;
        if (!unit) return false;
        if (unit.type === 'drone') return !zone.revealed;
        if (!zone.revealed) return false;
        return zone.needs.includes(unit.type) && unit.canMitigate.includes(unit.type) && severity(zone.status) > 1;
      }

      function reachableForSelected(zone) {
        const unit = state.selectedUnitId ? getUnit(state.selectedUnitId) : null;
        if (!unit) return false;
        if (unit.movedTurn === state.turn || state.actionsLeft <= 0) return false;
        return canMoveUnit(unit, zone).ok;
      }

      // ---------- Audio (WebAudio, no external files) ----------
      function ensureAudio() {
        try {
          if (!audioCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) audioCtx = new AC();
          }
          if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
        } catch (err) { /* audio unavailable */ }
      }
      function tone(freq, start, dur, type, vol, slideTo) {
        if (!soundEnabled || !audioCtx) return;
        try {
          const t0 = audioCtx.currentTime + start;
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = type || 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(vol || 0.04, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(t0); osc.stop(t0 + dur + 0.03);
        } catch (err) { /* ignore */ }
      }
      const sfx = {
        select() { tone(520, 0, 0.08, 'triangle', 0.03); },
        move() { tone(440, 0, 0.1, 'triangle', 0.04); tone(660, 0.07, 0.12, 'triangle', 0.035); },
        scan() { tone(300, 0, 0.5, 'sine', 0.035, 1200); tone(900, 0.15, 0.3, 'sine', 0.02, 1600); },
        stabilize() { tone(523, 0, 0.12, 'sine', 0.05); tone(659, 0.1, 0.12, 'sine', 0.05); tone(784, 0.2, 0.22, 'sine', 0.05); },
        impact() { tone(160, 0, 0.3, 'sawtooth', 0.05, 70); tone(110, 0.05, 0.4, 'square', 0.025, 55); },
        turn() { tone(196, 0, 0.3, 'sawtooth', 0.035, 130); tone(261, 0.12, 0.25, 'triangle', 0.03); },
        win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.05)); },
        deny() { tone(200, 0, 0.12, 'square', 0.03, 150); },
        login() { tone(392, 0, 0.12, 'sine', 0.04); tone(523, 0.09, 0.14, 'sine', 0.045); tone(784, 0.2, 0.25, 'triangle', 0.045); },
        guest() { tone(660, 0, 0.09, 'triangle', 0.04); tone(880, 0.08, 0.16, 'triangle', 0.04); }
      };
      function toggleSound() {
        soundEnabled = !soundEnabled;
        const b = document.getElementById('btn-sound');
        b.textContent = soundEnabled ? '🔊 Sound On' : '🔇 Sound Off';
        if (soundEnabled) { ensureAudio(); sfx.select(); }
      }

      // ---------- Toast ----------
      function showToast(message, kind) {
        const layer = document.getElementById('toast-layer');
        if (!layer) return;
        const el = document.createElement('div');
        el.className = 'toast' + (kind ? ' ' + kind : '');
        el.textContent = message;
        layer.appendChild(el);
        setTimeout(() => { el.classList.add('leaving'); }, 3200);
        setTimeout(() => { el.remove(); }, 3600);
      }

      // ---------- Animation helpers ----------
      function spawnFloat(text, kind, rect, dy) {
        if (reduceMotion) return;
        const layer = document.getElementById('float-layer');
        const el = document.createElement('div');
        el.className = 'float-score ' + kind;
        el.textContent = text;
        let x = window.innerWidth / 2, y = window.innerHeight / 2 - 60;
        if (rect && rect.width) { x = rect.left + rect.width / 2 + (Math.random() * 24 - 12); y = rect.top + (dy || 24); }
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        layer.appendChild(el);
        setTimeout(() => el.remove(), 1250);
      }

      function spawnClickPulse(x, y, color) {
        if (reduceMotion) return;
        const el = document.createElement('div');
        el.className = 'click-pulse';
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.borderColor = color || 'rgba(245,158,11,.9)';
        document.getElementById('float-layer').appendChild(el);
        setTimeout(() => el.remove(), 650);
      }

      function flyGhost(fromRect, toRect, unit) {
        if (reduceMotion || !fromRect || !toRect || !fromRect.width || !toRect.width) return;
        const layer = document.getElementById('float-layer');
        const ghost = document.createElement('div');
        ghost.className = 'ghost-token';
        ghost.innerHTML = `<span class="ico ${unit.type}">${unit.icon}</span>`;
        const size = 42;
        const sx = fromRect.left + fromRect.width / 2;
        const sy = fromRect.top + fromRect.height / 2;
        const tx = toRect.left + toRect.width / 2;
        const ty = toRect.top + toRect.height / 2;
        ghost.style.left = (sx - size / 2) + 'px';
        ghost.style.top = (sy - size / 2) + 'px';
        ghost.style.width = size + 'px';
        ghost.style.height = size + 'px';
        layer.appendChild(ghost);
        const dx = tx - sx, dy = ty - sy;
        const anim = ghost.animate([
          { transform: 'translate(0,0) scale(0.9)', opacity: 1 },
          { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 34}px) scale(1.25)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.95)`, opacity: 0.9 }
        ], { duration: 480, easing: 'cubic-bezier(.2,.75,.2,1)' });
        const done = () => ghost.remove();
        if (anim.finished) anim.finished.then(done).catch(done); else anim.onfinish = done;
        spawnClickPulse(tx, ty, 'rgba(96,165,250,.85)');
      }

      function launchConfetti(count) {
        if (reduceMotion || !count) return;
        const layer = document.getElementById('float-layer');
        const colors = ['#f59e0b', '#38bdf8', '#34d399', '#f87171', '#a78bfa', '#fde68a'];
        for (let i = 0; i < count; i++) {
          const p = document.createElement('div');
          p.className = 'confetti-piece';
          p.style.left = (Math.random() * 100) + 'vw';
          p.style.background = colors[Math.floor(Math.random() * colors.length)];
          p.style.setProperty('--dx', (Math.random() * 260 - 130) + 'px');
          p.style.setProperty('--rot', (Math.random() * 1440 - 720) + 'deg');
          p.style.setProperty('--dur', (2.2 + Math.random() * 1.6) + 's');
          p.style.setProperty('--delay', (Math.random() * 0.5) + 's');
          p.style.width = (6 + Math.random() * 6) + 'px';
          p.style.height = (10 + Math.random() * 8) + 'px';
          if (Math.random() < 0.3) p.style.borderRadius = '50%';
          layer.appendChild(p);
          setTimeout(() => p.remove(), 4800);
        }
      }

      function shakeScreen() {
        if (reduceMotion) return;
        const app = document.querySelector('.app');
        app.classList.remove('screen-shake');
        void app.offsetWidth;
        app.classList.add('screen-shake');
        setTimeout(() => app.classList.remove('screen-shake'), 520);
      }

      function pulseMetric(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('pulse');
        void el.offsetWidth;
        el.classList.add('pulse');
      }

      function animateNumber(id, target, formatter) {
        const el = document.getElementById(id);
        if (!el) return;
        const fmt = formatter || (v => String(v));
        const prev = (id in numberState) ? numberState[id] : target;
        if (prev === target) {
          if (!activeAnims[id]) el.textContent = fmt(target);
          numberState[id] = target;
          return;
        }
        numberState[id] = target;
        if (reduceMotion) { el.textContent = fmt(target); return; }
        const seq = (numberAnimSeq[id] || 0) + 1;
        numberAnimSeq[id] = seq;
        activeAnims[id] = true;
        const start = prev, delta = target - prev, dur = 420, t0 = performance.now();
        function tick(t) {
          if (numberAnimSeq[id] !== seq) return;
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(Math.round(start + delta * eased));
          if (p < 1) requestAnimationFrame(tick); else activeAnims[id] = false;
        }
        requestAnimationFrame(tick);
      }

      function showTurnOverlay(kicker, title, sub, duration, tone) {
        const overlay = document.getElementById('turn-overlay');
        const card = document.getElementById('turn-card');
        document.getElementById('overlay-kicker').textContent = kicker;
        document.getElementById('overlay-title').textContent = title;
        document.getElementById('overlay-sub').textContent = sub;
        card.classList.remove('good', 'bad');
        if (tone) card.classList.add(tone);
        overlay.classList.add('show');
        clearTimeout(overlayTimer);
        overlayTimer = setTimeout(() => overlay.classList.remove('show'), duration || 1250);
      }

      function markZoneAnim(zoneId, cls) {
        const zone = getZone(zoneId);
        if (!zone) return;
        zone.anim = cls;
        setTimeout(() => {
          if (zone.anim === cls) { zone.anim = ''; renderBoard(); }
        }, 1060);
      }

      function replayIntro() {
        if (reduceMotion) return;
        const board = document.getElementById('board');
        board.classList.remove('intro');
        void board.offsetWidth;
        board.classList.add('intro');
      }

      function mitigateZone(zone, reason, rect) {
        if (!zone.revealed) return false;
        if (!hasMatchingCoverage(zone)) return false;
        const before = zone.status;
        if (severity(before) <= 1) return false;
        if (zone.mitigatedTurn === state.turn) return false;
        zone.status = statusFromSeverity(severity(before) - 1);
        zone.mitigatedTurn = state.turn;
        state.score.stabilized += 1;
        const match = matchingUnits(zone).map(u => u.label).join(', ');
        log(`${reason}: ${match} addressed ${zone.name} (${zoneStatusLabel(before)} → ${zoneStatusLabel(zone.status)}).`);
        markZoneAnim(zone.id, 'just-stabilized');
        spawnFloat('+20', 'good', rect, 18);
        sfx.stabilize();
        return true;
      }

      function computeMetrics() {
        const revealedZones = state.zones.filter(z => z.revealed);
        const critical = revealedZones.filter(z => z.status === 'critical');
        const uncovered = critical.filter(z => !hasMatchingCoverage(z));
        const stableCount = revealedZones.filter(z => z.status === 'stable').length;
        const stability = revealedZones.length ? Math.round((stableCount / revealedZones.length) * 100) : 0;
        const score = (state.score.stabilized * 20) + (state.score.prevented * 10) + (state.score.intel * 10) - (state.score.impacts * 15);
        return { critical: critical.length, uncovered: uncovered.length, stability, stableCount, revealedCount: revealedZones.length, score };
      }

      function stabilityGrade(v) {
        if (v >= 85) return 'A';
        if (v >= 65) return 'B';
        if (v >= 45) return 'C';
        if (v >= 25) return 'D';
        return 'E';
      }

      function renderMetrics() {
        const m = computeMetrics();
        animateNumber('m-turn', state.turn);
        animateNumber('m-actions', state.actionsLeft, v => `${v} / ${ACTIONS_PER_TURN}`);
        animateNumber('m-critical', m.critical);
        animateNumber('m-uncovered', m.uncovered);
        animateNumber('m-stability', m.stability, v => `${v}%`);
        animateNumber('m-score', m.score);

        const a = document.getElementById('m-actions');
        a.className = 'value ' + (state.actionsLeft > 0 ? 'warn' : 'bad');
        const c = document.getElementById('m-critical'); c.className = 'value ' + (m.critical === 0 ? 'good' : 'bad');
        const u = document.getElementById('m-uncovered'); u.className = 'value ' + (m.uncovered === 0 ? 'good' : 'bad');
        const s = document.getElementById('m-stability'); s.className = 'value ' + (m.stability >= 60 ? 'good' : (m.stability >= 35 ? 'warn' : 'bad'));
        const sc = document.getElementById('m-score'); sc.className = 'value ' + (m.score >= 0 ? 'good' : 'bad');

        // Stability ring gauge (SVG stroke animation)
        const gaugeFill = document.getElementById('gauge-fill');
        const gaugeText = document.getElementById('gauge-text');
        const circumference = 100.53;
        const gaugeColor = m.stability >= 60 ? '#34d399' : (m.stability >= 35 ? '#fbbf24' : '#f87171');
        if (gaugeFill) {
          gaugeFill.style.strokeDashoffset = String(circumference * (1 - m.stability / 100));
          gaugeFill.style.stroke = gaugeColor;
        }
        if (gaugeText) {
          gaugeText.textContent = stabilityGrade(m.stability);
          gaugeText.style.color = gaugeColor;
        }
        lastGaugeValue = m.stability;

        // Action pips with drop / refill animation
        const pips = document.getElementById('action-pips');
        pips.innerHTML = '';
        const droppedFrom = (prevMetrics && prevMetrics.actions > state.actionsLeft) ? state.actionsLeft : -1;
        const refilledTo = (prevMetrics && prevMetrics.actions < state.actionsLeft) ? state.actionsLeft : -1;
        for (let i = 0; i < ACTIONS_PER_TURN; i++) {
          const pip = document.createElement('span');
          let cls = 'pip' + (i < state.actionsLeft ? ' on' : '');
          if (droppedFrom >= 0 && i >= droppedFrom && i < prevMetrics.actions) cls += ' drop';
          if (refilledTo >= 0 && i < refilledTo && i >= prevMetrics.actions) cls += ' pop';
          pip.className = cls;
          pips.appendChild(pip);
        }

        if (prevMetrics) {
          if (m.critical !== prevMetrics.critical) pulseMetric('metric-critical');
          if (m.uncovered !== prevMetrics.uncovered) pulseMetric('metric-uncovered');
          if (m.stability !== prevMetrics.stability) pulseMetric('metric-stability');
          if (state.actionsLeft !== prevMetrics.actions) pulseMetric('metric-actions');
          if (state.turn !== prevMetrics.turn) pulseMetric('metric-turn');
          if (m.score !== prevMetrics.score) pulseMetric('metric-score');
        }
        prevMetrics = { critical: m.critical, uncovered: m.uncovered, stability: m.stability, actions: state.actionsLeft, turn: state.turn, score: m.score };
      }

      function renderScenarioStrip(m) {
        const sc = currentScenario();
        const strip = document.getElementById('scenario-strip');
        const metrics = m || computeMetrics();
        const best = getBestScores()[sc.id];
        const threats = sc.threats;
        const ended = state.threatIndex >= threats.length;
        let pill;
        if (ended) {
          pill = '<span class="threat-pill done"><span class="tp-dot"></span>✓ All threats resolved — ' + metrics.score + ' pts</span>';
        } else {
          const nextName = threats[state.threatIndex].name;
          const urgent = metrics.uncovered > 0 ? ' urgent' : '';
          pill = '<span class="threat-pill' + urgent + '"><span class="tp-dot"></span>Next threat ' + (state.threatIndex + 1) + '/' + threats.length + ' · ' + escapeHtml(nextName) + '</span>';
        }
        strip.innerHTML =
          '<div class="scenario-now">' +
            '<span class="sc-icon" aria-hidden="true">' + sc.icon + '</span>' +
            '<span class="sc-name">' + escapeHtml(sc.name) + '</span>' +
            '<span class="level-badge ' + difficultyClass(sc.level) + '">' + escapeHtml(sc.levelLabel) + '</span>' +
            '<span class="sc-tag">' + escapeHtml(sc.tagline) + '</span>' +
            (best !== undefined ? '<span class="level-badge" style="color:#fde68a;border-color:rgba(251,191,36,.35);background:rgba(251,191,36,.1)">Best ' + best + ' pts</span>' : '') +
          '</div>' + pill;

        const title = document.getElementById('board-title');
        if (title) title.textContent = 'Incident Board — ' + sc.name;
        const hint = document.getElementById('board-hint');
        if (hint) hint.textContent = ended ? 'Scenario complete — open 🎬 Scenarios to try another disaster' : 'Select a unit, then click a reachable zone to deploy (costs 1 action)';
      }

      function renderBoard() {
        const board = document.getElementById('board');
        board.classList.toggle('intro', introPending);
        board.innerHTML = '';
        const selectedUnit = state.selectedUnitId ? getUnit(state.selectedUnitId) : null;
        state.zones.forEach((zone, idx) => {
          const el = document.createElement('button');
          el.type = 'button';
          const covered = isCovered(zone);
          const showStatus = zone.revealed ? zone.status : 'unknown';
          const isRec = recommendedForSelected(zone);
          const isReach = reachableForSelected(zone);
          const outOfRange = selectedUnit && selectedUnit.movedTurn !== state.turn && state.actionsLeft > 0 && !isReach && state.selectedZoneId !== zone.id && !isRec;
          const statusChanged = !!lastRenderedStatus[zone.id] && lastRenderedStatus[zone.id] !== showStatus;
          const barAnim = !introPending && statusChanged;
          el.className = 'zone ' + showStatus + (state.selectedZoneId === zone.id ? ' selected' : '') + (isRec ? ' recommended' : '') + (isReach ? ' reachable' : '') + (outOfRange ? ' out-of-range' : '') + (zone.anim ? ' ' + zone.anim : '');
          el.dataset.zoneId = zone.id;
          el.style.animationDelay = (idx * 0.045) + 's';
          el.setAttribute('aria-label', `Zone ${zone.id} ${zone.name}, ${zoneStatusLabel(showStatus)}`);
          el.setAttribute('aria-pressed', state.selectedZoneId === zone.id ? 'true' : 'false');

          const units = unitsInZone(zone.id);
          const hazardText = zone.revealed ? zone.hazard : 'Fog of war: unknown. Drone scan reveals status + forecast.';
          const needText = zone.revealed ? ('Needs: ' + zone.needs.map(formatNeed).join(', ')) : 'Needs: reconnaissance';
          const match = hasMatchingCoverage(zone);
          const critical = zone.revealed && zone.status === 'critical';
          const coverageText = match ? 'Matched response active' : (covered ? (critical ? 'Covered — wrong role' : 'Covered (no need match)') : (critical ? 'Uncovered critical' : 'No unit'));
          const forecastText = zone.revealed && zone.forecast ? `Forecast: ${zone.forecast}` : (zone.revealed ? '' : 'Forecast: hidden until scanned.');
          const tokens = units.map(u => `<span class="unit-token${pendingTokenPops.has(u.id) ? ' token-new' : ''}" data-uid="${u.id}"><span class="ico ${u.type}">${u.icon}</span>${escapeHtml(u.label)}</span>`).join('');
          const overlay = zone.anim === 'scan-reveal'
            ? '<div class="scan-wave w1"></div><div class="scan-wave w2"></div><div class="scan-sweep"></div>'
            : (zone.anim === 'just-hit' ? '<div class="hit-overlay"></div>' : '');

          el.innerHTML = `
            <span class="stripe"></span>
            ${overlay}
            <div class="zone-top">
              <div><div class="zone-name">${escapeHtml(zone.name)}</div><div class="zone-id">Zone ${zone.id}</div></div>
              <div class="status ${showStatus}">${zoneStatusLabel(showStatus)}</div>
            </div>
            <div class="zone-hazard">${escapeHtml(hazardText)}</div>
            <div class="zone-forecast">${escapeHtml(forecastText)}</div>
            <div class="risk-bar"><div class="risk-fill ${showStatus}${barAnim ? ' bar-anim' : ''}" style="width:${riskPercent(showStatus)}%"></div></div>
            <div class="zone-units">${tokens}</div>
            ${isRec ? '<div class="rec-badge">Recommended for selected unit</div>' : (isReach && selectedUnit ? '<div class="rec-badge" style="color:#d1fae5;border-color:rgba(52,211,153,0.35);background:rgba(52,211,153,0.1);">In range</div>' : '')}
            <div class="zone-foot">
              <span>${escapeHtml(needText)}</span>
              <span class="coverage ${match ? 'good' : (critical ? 'bad' : '')}">${escapeHtml(coverageText)}</span>
            </div>
          `;
          el.addEventListener('click', (ev) => onZoneClick(zone.id, el, ev));
          board.appendChild(el);
          lastRenderedStatus[zone.id] = showStatus;
        });
        pendingTokenPops.clear();
        introPending = false;
      }

      function renderUnits() {
        const list = document.getElementById('units-list');
        list.innerHTML = '';
        state.units.forEach(u => {
          const row = document.createElement('button');
          row.type = 'button';
          const exhausted = u.movedTurn === state.turn;
          row.dataset.uidRow = u.id;
          row.className = 'unit-row' + (state.selectedUnitId === u.id ? ' selected' : '') + (exhausted ? ' exhausted' : '');
          row.setAttribute('aria-pressed', state.selectedUnitId === u.id ? 'true' : 'false');
          const loc = u.zoneId ? ('Zone ' + u.zoneId + ' · ' + getZone(u.zoneId).name) : reserveBaseLabel();
          const moveState = exhausted ? 'Moved this turn' : `Range ${u.range}`;
          row.title = u.ability;
          row.innerHTML = `
            <div class="unit-main">
              <span class="unit-token"><span class="ico ${u.type}">${u.icon}</span></span>
              <div>
                <div class="unit-name">${escapeHtml(u.label)}</div>
                <div class="unit-meta"><span class="unit-ability">${escapeHtml(u.ability)}</span><br><span style="color:${exhausted ? '#fca5a5' : '#9af0ca'}">${moveState}</span></div>
              </div>
            </div>
            <div class="unit-loc">${escapeHtml(loc)}</div>
          `;
          row.addEventListener('click', () => onUnitClick(u.id));
          list.appendChild(row);
        });
        const selected = state.selectedUnitId ? getUnit(state.selectedUnitId) : null;
        document.getElementById('selected-label').textContent = selected ? ('Selected: ' + selected.label) : 'No unit selected';
        document.getElementById('btn-unassign').disabled = !(selected && selected.zoneId);
      }

      function renderDetail() {
        const box = document.getElementById('detail-box');
        const unit = state.selectedUnitId ? getUnit(state.selectedUnitId) : null;
        const zone = state.selectedZoneId ? getZone(state.selectedZoneId) : null;
        if (unit && zone) {
          const move = canMoveUnit(unit, zone);
          const isMatch = zone.revealed && zone.needs.includes(unit.type) && unit.canMitigate.includes(unit.type);
          const droneNote = unit.type === 'drone'
            ? 'Drone reveals intel but does not mitigate hazards.'
            : (isMatch ? (severity(zone.status) > 1 ? 'Need match: yes — deploying here mitigates risk.' : 'Need match: yes, but this zone is already stable.') : 'Need match: no — no direct mitigation for this zone.');
          box.innerHTML = `<strong>Move plan:</strong> ${escapeHtml(unit.label)} → ${escapeHtml(zone.name)} (${zone.id})<br>
            <span class="muted">Range check:</span> ${move.ok ? 'Reachable (cost 1 action)' : escapeHtml(move.reason)}<br>
            <span class="muted">Effect:</span> ${escapeHtml(droneNote)}<br>
            <span class="muted">Zone needs:</span> ${zone.revealed ? escapeHtml(zone.needs.map(formatNeed).join(', ')) : 'Unknown (scan first)'}<br>
            <span class="muted">Hazard:</span> ${zone.revealed ? escapeHtml(zone.hazard) : 'Unknown.'}`;
          return;
        }
        if (zone) {
          const units = unitsInZone(zone.id);
          const matches = matchingUnits(zone);
          box.innerHTML = `<strong>${escapeHtml(zone.name)} (${zone.id})</strong><br>
            <span class="muted">Status:</span> ${zone.revealed ? zoneStatusLabel(zone.status) : 'Unknown'}<br>
            <span class="muted">Needs:</span> ${zone.revealed ? escapeHtml(zone.needs.map(formatNeed).join(', ')) : 'Reconnaissance'}<br>
            <span class="muted">Forecast:</span> ${zone.revealed ? escapeHtml(zone.forecast || 'No forecast') : 'Hidden until scanned'}<br>
            <span class="muted">Units:</span> ${units.length ? escapeHtml(units.map(u => u.label).join(', ')) : 'None'}<br>
            <span class="muted">Mitigation:</span> ${matches.length ? 'Active (' + escapeHtml(matches.map(u => u.label).join(', ')) + ')' : 'No matching response'}`;
          return;
        }
        if (unit) {
          box.innerHTML = `<strong>${escapeHtml(unit.label)}</strong> <span class="muted">(${formatNeed(unit.type)}, range ${unit.range})</span><br>
            <span class="muted">Capability:</span> ${escapeHtml(unit.ability)}<br>
            <span class="muted">Position:</span> ${unit.zoneId ? ('Zone ' + unit.zoneId + ' · ' + getZone(unit.zoneId).name) : ('Reserve (deploys from base ' + baseZoneId() + ')')}<br>
            <span class="muted">Action:</span> ${unit.movedTurn === state.turn ? 'Already moved this turn.' : (state.actionsLeft > 0 ? 'Select a reachable zone to deploy (cost 1 action).' : 'No actions left this turn.')}<br>
            <span class="muted">Rule:</span> ${unit.type === 'drone' ? 'Drone scans reveal intel/forecasts but cannot mitigate hazards. Only matching needs are mitigated.' : 'Only matching needs are mitigated (e.g., Medic solves medical needs).'}`;
          return;
        }
        box.innerHTML = '<span class="muted">Select a unit to see its move range and recommended zones. Matching a unit to a zone need mitigates the hazard.</span>';
      }

      function finalGrade(score) {
        if (score >= 90) return 'Excellent command — strong prioritization and matching responses.';
        if (score >= 50) return 'Good response — key zones stabilized, some impacts avoided.';
        if (score >= 10) return 'Mixed outcome — coordination helped, but gaps caused avoidable impact.';
        return 'Critical gaps — reassess unit matching and prioritization.';
      }

      function gradeTone(score) {
        if (score >= 90) return 'good';
        if (score >= 50) return 'good';
        if (score >= 10) return '';
        return 'bad';
      }

      function renderScore() {
        const m = computeMetrics();
        const box = document.getElementById('score-box');
        const totalThreats = currentScenario().threats.length;
        const end = state.threatIndex >= totalThreats;
        const best = getBestScores()[state.scenarioId];
        box.innerHTML = `
          <div class="score-big" id="score-big">${m.score} pts</div>
          <div>Stabilizations: <strong>+${state.score.stabilized * 20}</strong> (${state.score.stabilized})</div>
          <div>Threats prevented: <strong>+${state.score.prevented * 10}</strong> (${state.score.prevented})</div>
          <div>Intel gained: <strong>+${state.score.intel * 10}</strong> (${state.score.intel})</div>
          <div>Impacts from uncovered threats: <strong>-${state.score.impacts * 15}</strong> (${state.score.impacts})</div>
          <div>Actions used: <strong>${state.score.actionsUsed}</strong></div>
          ${end ? `<div style="margin-top:8px;color:#f3d28a;"><strong>Final result:</strong> ${finalGrade(m.score)}</div>` : `<div style="margin-top:8px;color:#9fb0c8;">End all ${totalThreats} threat moves to see the final grade.</div>`}
          ${best !== undefined ? `<div class="score-best">🏆 Best on this device for ${escapeHtml(currentScenario().name)}: <strong>${best} pts</strong></div>` : ''}
        `;
        const scoreBig = document.getElementById('score-big');
        if (scoreBig && lastRenderedScore !== null && lastRenderedScore !== m.score && !reduceMotion) {
          scoreBig.classList.add('bump');
        }
        lastRenderedScore = m.score;
      }

      function renderLog() {
        const el = document.getElementById('log');
        if (!state.log.length) { el.innerHTML = '<div class="log-empty">No events yet.</div>'; lastLogCount = 0; return; }
        const newCount = Math.max(0, state.log.length - lastLogCount);
        el.innerHTML = state.log.map((e, i) => `<div class="log-entry${i < newCount ? ' new' : ''}"${i < newCount ? ` style="animation-delay:${Math.min(i * 0.05, 0.2)}s"` : ''}><span class="log-time">[${escapeHtml(e.t)}]</span>${escapeHtml(e.msg)}</div>`).join('');
        lastLogCount = state.log.length;
      }

      function suggestMove() {
        const threats = currentScenario().threats;
        if (state.threatIndex >= threats.length) return 'Scenario complete.';
        if (state.actionsLeft <= 0) return 'No actions left. End the turn to trigger the next threat and see consequences.';
        const targets = state.zones
          .filter(z => z.revealed && z.status !== 'stable' && !hasMatchingCoverage(z))
          .sort((a, b) => severity(b.status) - severity(a.status));
        for (const zone of targets) {
          const candidates = state.units
            .filter(u => u.canMitigate.includes(u.type) && zone.needs.includes(u.type) && u.movedTurn !== state.turn && u.zoneId !== zone.id)
            .map(u => ({ u, move: canMoveUnit(u, zone) }))
            .filter(x => x.move.ok)
            .sort((a, b) => a.move.dist - b.move.dist);
          if (candidates.length) {
            const best = candidates[0];
            return `Suggested move: deploy ${best.u.label} to ${zone.name} (${zone.id}) — need match (${zone.needs.map(formatNeed).join(', ')}), distance ${best.move.dist}, reduces ${zoneStatusLabel(zone.status)} risk.`;
          }
        }
        const unknown = state.zones.find(z => !z.revealed);
        if (unknown && state.actionsLeft > 0) return `Suggested move: drone scan ${unknown.name} (${unknown.id}) to reveal hidden risk/forecast before committing units.`;
        return 'Suggested move: reposition for the next threat forecast, or end the turn.';
      }

      function renderBanner() {
        const banner = document.getElementById('banner');
        const m = computeMetrics();
        const suggestion = suggestMove();
        const threats = currentScenario().threats;
        if (state.threatIndex >= threats.length) {
          banner.innerHTML = `<strong>Scenario complete.</strong> Final score: ${m.score} pts. ${escapeHtml(finalGrade(m.score))}`;
          banner.style.borderColor = '#3f7a5f'; banner.style.background = '#18352d'; return;
        }
        if (m.uncovered > 0) {
          banner.innerHTML = `<strong>Check:</strong> ${m.uncovered} critical zone(s) have no matching unit. ${escapeHtml(suggestion)}`;
          banner.style.borderColor = '#a84848'; banner.style.background = '#3a1f28'; return;
        }
        banner.innerHTML = `<strong>Turn ${state.turn}:</strong> ${state.actionsLeft} action(s) left. ${escapeHtml(suggestion)}`;
        banner.style.borderColor = '#3a5278'; banner.style.background = '#18263f';
      }

      function overlayBlocksApp() {
        const gate = document.getElementById('gate-overlay');
        const brief = document.getElementById('brief-overlay');
        const logEl = document.getElementById('log-overlay');
        const intro = document.getElementById('intro-overlay');
        return (gate && !gate.classList.contains('hidden')) || (brief && !brief.classList.contains('hidden')) || (logEl && !logEl.classList.contains('hidden')) || (intro && !intro.hidden);
      }

      function render() {
        const active = document.activeElement;
        let restoreSel = null;
        if (active && active !== document.body) {
          if (active.dataset && active.dataset.zoneId) restoreSel = `.zone[data-zone-id="${active.dataset.zoneId}"]`;
          else if (active.dataset && active.dataset.uidRow) restoreSel = `[data-uid-row="${active.dataset.uidRow}"]`;
          else if (active.id) restoreSel = '#' + active.id;
        }
        renderMetrics(); renderBoard(); renderUnits(); renderDetail(); renderScore(); renderLog(); renderBanner(); renderScenarioStrip();
        const threats = currentScenario().threats;
        document.getElementById('btn-threat').disabled = !missionStarted || state.threatIndex >= threats.length;
        document.getElementById('btn-scout').disabled = !missionStarted;
        if (restoreSel && !overlayBlocksApp()) {
          const el = document.querySelector(restoreSel);
          if (el && document.contains(el)) {
            try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
          }
        }
      }

      function onUnitClick(unitId) {
        const next = state.selectedUnitId === unitId ? null : unitId;
        state.selectedUnitId = next;
        if (next) { ensureAudio(); sfx.select(); }
        render();
      }

      function onZoneClick(zoneId, anchorEl, ev) {
        if (!missionStarted) return;
        const rect = anchorEl ? anchorEl.getBoundingClientRect() : null;
        if (!reduceMotion) {
          const px = (ev && ev.clientX) ? ev.clientX : (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
          const py = (ev && ev.clientY) ? ev.clientY : (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);
          if (ev && ev.clientX) spawnClickPulse(px, py, state.selectedUnitId ? 'rgba(96,165,250,.9)' : 'rgba(245,158,11,.9)');
        }
        state.selectedZoneId = zoneId;
        const unit = state.selectedUnitId ? getUnit(state.selectedUnitId) : null;
        const zone = getZone(zoneId);
        if (!unit) {
          if (!zone.revealed) log(`Zone ${zone.id} (${zone.name}) is unknown. Use Drone scan to reveal status and forecast.`);
          else log(`Inspected Zone ${zone.id} (${zone.name}): ${zoneStatusLabel(zone.status)}. Needs: ${zone.needs.map(formatNeed).join(', ')}.`);
          render(); return;
        }

        const from = unit.zoneId ? getZone(unit.zoneId) : null;
        if (from && from.id === zoneId) {
          log(`${unit.label} is already at Zone ${zone.id} (${zone.name}).`);
          render(); return;
        }

        const move = canMoveUnit(unit, zone);
        if (!move.ok) {
          log(`Cannot move: ${move.reason}`);
          sfx.deny();
          spawnFloat('Blocked', 'bad', rect, 18);
          render(); return;
        }

        const srcEl = document.querySelector(`.zone .unit-token[data-uid="${unit.id}"]`) || document.querySelector(`[data-uid-row="${unit.id}"]`);
        const srcRect = srcEl ? srcEl.getBoundingClientRect() : null;

        unit.zoneId = zone.id;
        unit.movedTurn = state.turn;
        state.actionsLeft -= 1;
        state.score.actionsUsed += 1;
        pendingTokenPops.add(unit.id);
        const fromLabel = from ? `Zone ${from.id} (${from.name})` : 'reserve';
        log(`${unit.label} moved from ${fromLabel} to Zone ${zone.id} (${zone.name}) [distance ${move.dist}, -1 action].`);

        let mitigated = false;
        if (!zone.revealed) {
          log(`Note: ${zone.name} is unscanned. Use Drone scan to confirm needs before relying on mitigation.`);
        } else if (unit.type === 'drone') {
          log(`Drone Scout is positioned at ${zone.name} for reconnaissance (no hazard mitigation).`);
        } else if (hasMatchingCoverage(zone)) {
          mitigated = mitigateZone(zone, 'Deployment impact', rect);
          if (!mitigated) log(`Coverage note: ${zone.name} already had its mitigation this turn.`);
        } else {
          log(`Coverage note: ${unit.label} does not match ${zone.name} needs (${zone.needs.map(formatNeed).join(', ')}). No direct mitigation.`);
        }

        if (!mitigated) {
          markZoneAnim(zone.id, unit.type === 'drone' ? 'scan-reveal' : 'just-deployed');
        }

        // The unit has acted this turn — release the selection so the next click picks a fresh unit.
        state.selectedUnitId = null;
        sfx.move();
        render();

        if (srcRect && !reduceMotion) {
          const dstEl = document.querySelector(`.zone .unit-token[data-uid="${unit.id}"]`);
          if (dstEl) flyGhost(srcRect, dstEl.getBoundingClientRect(), unit);
        }
        if (!mitigated) spawnFloat('-1 action', 'info', rect, 50);
      }

      function resetScenarioState() {
        state = cloneInitial();
        lastRenderedStatus = {};
        lastLogCount = 0;
        prevMetrics = null;
        prevPips = null;
        numberState = {};
        numberAnimSeq = {};
        activeAnims = {};
        lastRenderedScore = null;
        lastGaugeValue = null;
        pendingTokenPops.clear();
        introPending = true;
        clearTimeout(overlayTimer);
        const ov = document.getElementById('turn-overlay');
        if (ov) ov.classList.remove('show');
        const fl = document.getElementById('float-layer');
        if (fl) fl.innerHTML = '';
        document.querySelectorAll('.ghost-token').forEach(g => g.remove());
      }

      function nextThreat() {
        if (!missionStarted) return;
        const sc = currentScenario();
        const threats = sc.threats;
        if (state.threatIndex >= threats.length) return;
        const move = threats[state.threatIndex];
        const moveNo = state.threatIndex + 1;
        state.turn += 1;
        state.actionsLeft = ACTIONS_PER_TURN;
        state.units.forEach(u => { u.movedTurn = -1; });
        state.zones.forEach(z => { z.mitigatedTurn = -1; });

        ensureAudio();
        sfx.turn();
        showTurnOverlay('Threat Move ' + moveNo + ' / ' + threats.length, move.name, move.note, 1500);
        const board = document.getElementById('board');
        if (!reduceMotion) {
          board.classList.remove('threat-flash');
          void board.offsetWidth;
          board.classList.add('threat-flash');
        }
        log(`Threat Move ${moveNo} (${move.name}) begins. ${move.note}`);

        let anyImpact = false;
        let anyPrevented = false;

        move.events.forEach(ev => {
          const zone = getZone(ev.zoneId);
          const wasRevealed = zone.revealed;
          if (ev.reveal) zone.revealed = true;
          if (ev.needs) zone.needs = [...ev.needs];
          if (ev.hazard) zone.hazard = ev.hazard;
          if (ev.forecast) zone.forecast = ev.forecast;

          if (!wasRevealed && zone.revealed) {
            markZoneAnim(zone.id, 'scan-reveal');
            log(`New intel: ${zone.name} (${zone.id}) reported as ${zoneStatusLabel(ev.escalateTo || zone.status)}. Needs: ${zone.needs.map(formatNeed).join(', ')}.`);
          }

          const matched = hasMatchingCoverage(zone);
          const covered = isCovered(zone);
          const before = zone.status;

          if (matched) {
            const responder = matchingUnits(zone)[0];
            state.score.prevented += 1;
            anyPrevented = true;
            // Matched coverage softens the outcome one step below the worst of (current status, incoming threat).
            const worst = Math.max(severity(before), severity(ev.escalateTo));
            const heldStatus = statusFromSeverity(Math.max(1, worst - 1));
            zone.status = heldStatus;
            const heldLabel = zoneStatusLabel(heldStatus);
            if (severity(heldStatus) < severity(before)) {
              log(`Prevented: ${responder.label} matched ${zone.name}'s need. Softened: ${zoneStatusLabel(before)} → ${heldLabel} (avoided ${zoneStatusLabel(ev.escalateTo)}).`);
            } else if (severity(heldStatus) > severity(before)) {
              log(`Prevented: ${responder.label} matched ${zone.name}'s need. ${zoneStatusLabel(ev.escalateTo)} avoided — impact limited to ${heldLabel}.`);
            } else {
              log(`Prevented: ${responder.label} matched ${zone.name}'s need. ${zoneStatusLabel(ev.escalateTo)} avoided — status held at ${heldLabel}.`);
            }
            markZoneAnim(zone.id, 'just-stabilized');
            spawnFloat('+10 prevented', 'good');
          } else {
            const nextStatus = statusFromSeverity(Math.max(severity(before), severity(ev.escalateTo)));
            zone.status = nextStatus;
            const wasCritical = before === 'critical';
            if (zone.status === 'critical') {
              state.score.impacts += 1;
              anyImpact = true;
              log(`Impact: ${zone.name} ${wasCritical ? 'remains' : 'escalated to'} CRITICAL. ${covered ? 'Unit present but wrong role for this need (' + zone.needs.map(formatNeed).join(', ') + ').' : 'No unit covering this zone.'}`);
              markZoneAnim(zone.id, 'just-hit');
              spawnFloat('-15 impact', 'bad');
            } else if (severity(nextStatus) > severity(before)) {
              log(`Escalation: ${zone.name} worsened to ${zoneStatusLabel(zone.status)}. ${covered ? 'Coverage present but not a need match.' : 'No unit assigned.'}`);
              markZoneAnim(zone.id, 'just-hit');
            } else {
              log(`Threat hit: ${zone.name} remains ${zoneStatusLabel(zone.status)}. ${covered ? 'Coverage present but not a need match.' : 'No unit assigned.'}`);
            }
          }
        });

        state.zones.forEach(zone => {
          if (zone.revealed && zone.status === 'critical' && !hasMatchingCoverage(zone)) {
            const targetedNow = move.events.some(e => e.zoneId === zone.id);
            if (!targetedNow) {
              state.score.impacts += 1;
              anyImpact = true;
              log(`Ongoing impact: ${zone.name} remains CRITICAL without a matching response.`);
              markZoneAnim(zone.id, 'just-hit');
            }
          }
        });

        state.threatIndex += 1;
        const m = computeMetrics();
        if (m.uncovered > 0) log(`ALERT: ${m.uncovered} critical zone(s) still lack a matching unit. Prioritize them next turn.`);
        if (anyImpact) { sfx.impact(); shakeScreen(); }
        else if (anyPrevented) sfx.stabilize();
        else sfx.select();

        if (state.threatIndex >= threats.length) {
          log(`Scenario complete: ${sc.name}. Final score: ${m.score} pts. ${finalGrade(m.score)}`);
          recordBestScore(sc.id, m.score);
          if (!state.completedRecorded) {
            state.completedRecorded = true;
            addAccessLog('Completed scenario', `${sc.name} — ${m.score} pts · ${state.score.stabilized} stabilized · ${state.score.prevented} prevented · ${state.score.impacts} impacts`);
          }
          setTimeout(() => {
            showTurnOverlay('Scenario Complete', m.score + ' pts', sc.name + ' — ' + finalGrade(m.score), 2800, gradeTone(m.score));
            if (m.score >= 50) { launchConfetti(80); sfx.win(); }
            else launchConfetti(24);
          }, 900);
        }
        render();
      }

      function scoutScan() {
        if (!missionStarted) return;
        if (state.actionsLeft <= 0) {
          log('Cannot scan: no action points left. End turn to get new actions.');
          sfx.deny();
          render();
          return;
        }
        const drone = state.units.find(u => u.type === 'drone');
        let target = null;
        if (drone && drone.zoneId) {
          const dz = getZone(drone.zoneId);
          if (dz && !dz.revealed) target = dz;
        }
        if (!target) target = state.zones.find(z => !z.revealed);
        if (!target) {
          log('Drone scan: no unknown zones remain. Fog of war is cleared.');
          sfx.deny();
          render();
          return;
        }

        ensureAudio();
        target.revealed = true;
        state.actionsLeft -= 1;
        state.score.intel += 1;
        state.score.actionsUsed += 1;
        state.selectedZoneId = target.id;
        state.selectedUnitId = null;
        log(`Drone scan revealed Zone ${target.id} (${target.name}): ${zoneStatusLabel(target.status)}. Needs: ${target.needs.map(formatNeed).join(', ')}. Forecast: ${target.forecast || 'none'} [-1 action].`);
        markZoneAnim(target.id, 'scan-reveal');
        render();
        const zoneEl = document.querySelector(`.zone[data-zone-id="${target.id}"]`);
        spawnFloat('+10 intel', 'info', zoneEl ? zoneEl.getBoundingClientRect() : null, 22);
        setTimeout(() => sfx.scan(), 60);
        if (drone && drone.zoneId === target.id) {
          log('Drone is on-site providing live intel, but it cannot mitigate the hazard (needs a matching response unit).');
        }
      }

      function unassignSelected() {
        const unit = state.selectedUnitId ? getUnit(state.selectedUnitId) : null;
        if (!unit || !unit.zoneId) return;
        const from = getZone(unit.zoneId);
        unit.zoneId = null;
        log(`${unit.label} returned to reserve from Zone ${from.id} (${from.name}).`);
        sfx.select();
        render();
      }

      function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      }

      // ---------- Scenario loading & rules log ----------
      function logScenarioRules() {
        const sc = currentScenario();
        log(`Scenario loaded: ${sc.name} (${sc.levelLabel}). ${UNIT_DEFS.length} units, 8 actions per turn, ${sc.threats.length} threat turns.`);
        log('Rules: 8 actions/turn. Units move within range (Manhattan distance). Matching role-to-need mitigates hazards. Drone scans reveal intel but cannot mitigate.');
        log('Threats are dynamic: uncovered/mismatched zones escalate; matched responses prevent or soften impact.');
      }

      function loadScenario(index, opts) {
        opts = opts || {};
        if (index < 0 || index >= SCENARIOS.length) index = SCENARIO_INDEX;
        SCENARIO_INDEX = index;
        resetScenarioState();
        missionStarted = !!opts.start;
        const sc = currentScenario();
        logScenarioRules();
        if (opts.start) {
          addAccessLog(opts.logEvent || 'Started scenario', `${sc.name} (${sc.levelLabel}, ${sc.disaster})`);
          sfx.select();
          showTurnOverlay('Mission Start', sc.name, '8 actions per turn. Match the right unit to the right zone.');
        }
        saveSession();
        render();
        replayIntro();
      }

      // ---------- Access gate: codes, guest codes, session ----------
      const GUEST_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

      function normalizeCode(raw) {
        return String(raw == null ? '' : raw).trim().toUpperCase().replace(/\s+/g, '');
      }

      function getGuestCodes() {
        const list = safeStorageGet(STORAGE_KEYS.guest, []);
        return Array.isArray(list) ? list.filter(x => typeof x === 'string') : [];
      }

      function validateCode(raw) {
        const code = normalizeCode(raw);
        if (!code) return null;
        if (code === 'SYNAPSE-2026') return { code, label: 'Presenter', role: 'presenter' };
        const jm = /^JUDGE-(\d{2})$/.exec(code);
        if (jm) {
          const n = Number(jm[1]);
          if (n >= 1 && n <= 20) return { code, label: 'Judge ' + jm[1], role: 'judge' };
        }
        const tm = /^TEAM-(\d{2})$/.exec(code);
        if (tm) {
          const n = Number(tm[1]);
          if (n >= 1 && n <= 30) return { code, label: 'Team ' + tm[1], role: 'team' };
        }
        if (/^SYN-[A-Z0-9]{4}$/.test(code) && getGuestCodes().indexOf(code) !== -1) {
          return { code, label: 'Guest ' + code.slice(4), role: 'guest' };
        }
        return null;
      }

      function saveSession() {
        if (!currentUser) return;
        safeStorageSet(STORAGE_KEYS.session, {
          code: currentUser.code,
          label: currentUser.label,
          role: currentUser.role,
          scenarioIndex: SCENARIO_INDEX,
          at: new Date().toISOString()
        });
      }

      function updateUserUI() {
        const nameEl = document.getElementById('user-name');
        const tagEl = document.getElementById('user-role-tag');
        if (!nameEl || !tagEl) return;
        if (currentUser) {
          nameEl.textContent = currentUser.label;
          tagEl.textContent = currentUser.role;
          const cls = currentUser.role === 'judge' ? 'judge' : (currentUser.role === 'team' ? 'team' : (currentUser.role === 'guest' ? 'guest' : ''));
          tagEl.className = 'role-tag' + (cls ? ' ' + cls : '');
        } else {
          nameEl.textContent = 'Not signed in';
          tagEl.textContent = 'locked';
          tagEl.className = 'role-tag';
        }
      }

      function isGateOpen() {
        const gate = document.getElementById('gate-overlay');
        return !!gate && !gate.classList.contains('hidden');
      }

      function shakeGate() {
        if (reduceMotion) return;
        const gate = document.getElementById('gate-overlay');
        gate.classList.remove('shake');
        void gate.offsetWidth;
        gate.classList.add('shake');
        setTimeout(() => gate.classList.remove('shake'), 460);
      }

      function attemptLogin(rawCode, opts) {
        opts = opts || {};
        const errEl = document.getElementById('gate-error');
        const input = document.getElementById('gate-code-input');
        const code = normalizeCode(rawCode);
        const info = validateCode(code);
        if (!info) {
          ensureAudio();
          sfx.deny();
          if (errEl) {
            errEl.classList.remove('ok');
            errEl.textContent = code
              ? 'Code "' + code + '" is not valid. Use SYNAPSE-2026, JUDGE-01...20, TEAM-01...30, or generate a guest code.'
              : 'Enter an access code first, or generate a guest code.';
          }
          shakeGate();
          try { input.focus(); input.select(); } catch (err) { /* ignore */ }
          return false;
        }
        currentUser = info;
        ensureAudio();
        if (opts.generated) addAccessLog('Guest code generated', code + ' (valid on this device)');
        const how = opts.generated ? 'generated guest code' : (opts.chip ? 'shared code chip' : 'typed code');
        addAccessLog('Signed in', 'role: ' + info.role + ' · ' + how);
        saveSession();
        if (errEl) { errEl.textContent = ''; errEl.classList.remove('ok'); }
        updateUserUI();
        hideGate();
        sfx.login();
        showToast('Signed in as ' + info.label + ' (' + info.role + ')', 'good');
        if (opts.generated) {
          setTimeout(() => showToast('Guest code ' + code + ' created — reusable after sign-out on this device.', 'good'), 400);
        }
        openBrief();
        return true;
      }

      function generateGuestCode() {
        const list = getGuestCodes();
        let code = '';
        for (let attempt = 0; attempt < 40; attempt++) {
          let s = '';
          for (let i = 0; i < 4; i++) s += GUEST_ALPHABET[Math.floor(Math.random() * GUEST_ALPHABET.length)];
          code = 'SYN-' + s;
          if (list.indexOf(code) === -1) break;
        }
        if (list.indexOf(code) === -1) list.unshift(code);
        if (list.length > 60) list.length = 60;
        safeStorageSet(STORAGE_KEYS.guest, list);
        const input = document.getElementById('gate-code-input');
        input.value = code;
        const msg = document.getElementById('gate-copy-msg');
        if (msg) msg.textContent = 'Guest code ' + code + ' generated — opening workspace...';
        const errEl = document.getElementById('gate-error');
        if (errEl) { errEl.textContent = ''; errEl.classList.remove('ok'); }
        ensureAudio();
        sfx.guest();
        attemptLogin(code, { generated: true });
      }

      function signOut() {
        if (!currentUser) return;
        addAccessLog('Signed out', 'session locked');
        currentUser = null;
        safeStorageRemove(STORAGE_KEYS.session);
        missionStarted = false;
        closeBriefModal(false);
        closeLogModal(false);
        resetScenarioState();
        logScenarioRules();
        render();
        updateUserUI();
        showGate();
      }

      // ---------- Access log modal ----------
      function formatAccessTime(iso) {
        try {
          const d = new Date(iso);
          if (isNaN(d.getTime())) return String(iso || '');
          const pad = n => (n < 10 ? '0' : '') + n;
          return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
        } catch (err) { return String(iso || ''); }
      }

      function renderAccessLog() {
        const listEl = document.getElementById('access-log-list');
        if (!listEl) return;
        const entries = getAccessLog();
        if (!entries.length) {
          listEl.innerHTML = '<div class="access-empty">No access events recorded yet.</div>';
          return;
        }
        listEl.innerHTML = entries.map((e, i) => {
          const style = i < 12 ? ' style="animation-delay:' + (i * 0.025).toFixed(3) + 's"' : '';
          return '<div class="access-entry"' + style + '>' +
            '<div class="ae-time">' + escapeHtml(formatAccessTime(e.at)) + '</div>' +
            '<div class="ae-user">' + escapeHtml(e.label || 'Unknown') +
              '<br><span style="font-weight:400;color:#9fb0c8">' + escapeHtml(e.code || '—') + ' · ' + escapeHtml(e.role || 'guest') + '</span></div>' +
            '<div class="ae-ev">' + escapeHtml(e.event || '') + '</div>' +
          '</div>';
        }).join('');
      }

      function openLogModal() {
        if (!currentUser) return;
        renderAccessLog();
        const overlay = document.getElementById('log-overlay');
        overlay.classList.remove('hidden');
        setTimeout(() => { try { document.getElementById('btn-log-close').focus(); } catch (err) { /* ignore */ } }, 40);
      }

      function closeLogModal(focusBack) {
        const overlay = document.getElementById('log-overlay');
        if (overlay) overlay.classList.add('hidden');
        if (focusBack) { try { document.getElementById('btn-accesslog').focus(); } catch (err) { /* ignore */ } }
      }

      // ---------- Scenario select + mission brief modal ----------
      function renderScenarioModal() {
        const bests = getBestScores();
        const listEl = document.getElementById('scenario-list');
        const previewEl = document.getElementById('scenario-preview');
        if (!listEl || !previewEl) return;
        listEl.innerHTML = SCENARIOS.map((sc, i) => {
          const best = bests[sc.id];
          const active = i === modalScenarioIndex;
          const chips = (best !== undefined ? '<span class="best-chip">Best ' + best + ' pts</span><span class="done-chip">✓ Played</span>' : '');
          return '<button type="button" class="scenario-card' + (active ? ' active' : '') + '" data-scenario-index="' + i + '" aria-pressed="' + (active ? 'true' : 'false') + '" style="animation-delay:' + (i * 0.055).toFixed(3) + 's">' +
            '<span class="sc-emoji" aria-hidden="true">' + sc.icon + '</span>' +
            '<span class="sc-body" style="display:block;min-width:0">' +
              '<span class="sc-title" style="display:block">' + escapeHtml(sc.name) + '</span>' +
              '<span class="sc-sub" style="display:block">' + escapeHtml(sc.tagline) + '</span>' +
              '<span class="sc-meta"><span class="level-badge ' + difficultyClass(sc.level) + '">' + escapeHtml(sc.levelLabel) + '</span>' + chips + '</span>' +
            '</span>' +
          '</button>';
        }).join('');

        const sc = SCENARIOS[modalScenarioIndex];
        const best = bests[sc.id];
        const same = modalScenarioIndex === SCENARIO_INDEX;
        const activeRun = same && missionStarted && state.threatIndex < sc.threats.length;
        const endedRun = same && missionStarted && state.threatIndex >= sc.threats.length;
        const hiddenCount = sc.zones.filter(z => !z.revealed).length;
        const threatSeq = sc.threats.map((t, i) => (i + 1) + '. ' + escapeHtml(t.name)).join(' &nbsp;→&nbsp; ');
        let btnLabel = '▶ Start Mission';
        if (activeRun) btnLabel = '▶ Resume Mission';
        else if (endedRun) btnLabel = '↺ Replay Scenario';
        let note = best !== undefined ? 'Best on this device: ' + best + ' pts.' : 'No score recorded yet on this device.';
        if (activeRun) note = 'Current run in progress — resume to keep your score.';
        else if (endedRun) note = 'Scenario complete — replay resets the board and starts a fresh run.';
        else if (missionStarted && !same) note = 'Starting another scenario resets the board; current progress will be replaced.';

        previewEl.innerHTML =
          '<div class="preview-head">' +
            '<div class="preview-icon" aria-hidden="true">' + sc.icon + '</div>' +
            '<div>' +
              '<h3>' + escapeHtml(sc.name) + '</h3>' +
              '<div class="preview-tag">' + escapeHtml(sc.disaster) + ' · ' + escapeHtml(sc.levelLabel) + ' · ' + escapeHtml(sc.tagline) + '</div>' +
            '</div>' +
          '</div>' +
          '<p class="preview-brief">' + escapeHtml(sc.brief) + '</p>' +
          '<div class="preview-stats">' +
            '<div class="preview-stat">Threat moves<strong>' + sc.threats.length + '</strong></div>' +
            '<div class="preview-stat">Zones on board<strong>' + sc.zones.length + '</strong></div>' +
            '<div class="preview-stat">Hidden hazards<strong>' + hiddenCount + '</strong></div>' +
          '</div>' +
          '<div class="preview-threats"><strong>Threat sequence:</strong> ' + threatSeq + '</div>' +
          '<div class="preview-tips">' +
            '<div class="tip-item"><strong>8 actions</strong> per turn — deploy a unit or run a drone scan.</div>' +
            '<div class="tip-item"><strong>Match needs</strong> — Medic→medical, SAR→rescue, Fire→containment, Logistics→routes.</div>' +
            '<div class="tip-item"><strong>Hidden zones</strong> — scan before committing; fog hides hazards and forecasts.</div>' +
            '<div class="tip-item"><strong>Score</strong> — +20 stabilize, +10 prevent, +10 intel, −15 per impact.</div>' +
          '</div>' +
          '<div class="preview-actions">' +
            '<button type="button" class="primary big" id="btn-start">' + btnLabel + '</button>' +
            '<span class="preview-note">' + escapeHtml(note) + '</span>' +
          '</div>';

        const userEl = document.getElementById('modal-user');
        if (userEl) userEl.textContent = currentUser ? ('Signed in as ' + currentUser.label + ' (' + currentUser.role + ')') : 'Signed in as —';
      }

      function selectModalScenario(idx) {
        if (idx < 0 || idx >= SCENARIOS.length) return;
        modalScenarioIndex = idx;
        renderScenarioModal();
        const card = document.querySelector('#scenario-list .scenario-card[data-scenario-index="' + idx + '"]');
        if (card) { try { card.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
      }

      function openBrief() {
        if (!currentUser) return;
        modalScenarioIndex = SCENARIO_INDEX;
        renderScenarioModal();
        const overlay = document.getElementById('brief-overlay');
        overlay.classList.remove('hidden');
        setTimeout(() => {
          const card = document.querySelector('#scenario-list .scenario-card.active');
          const target = card || document.getElementById('btn-start');
          if (target) { try { target.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
        }, 60);
      }

      function closeBriefModal(focusBoard) {
        const overlay = document.getElementById('brief-overlay');
        if (overlay) overlay.classList.add('hidden');
        if (focusBoard) { try { document.getElementById('btn-threat').focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
      }

      function startFromModal() {
        if (!currentUser) return;
        const idx = modalScenarioIndex;
        const sc = SCENARIOS[idx];
        const same = idx === SCENARIO_INDEX;
        ensureAudio();
        closeBriefModal(false);
        if (same && missionStarted && state.threatIndex < sc.threats.length) {
          sfx.select();
          showToast('Resumed ' + sc.name + ' — turn ' + state.turn + '.', 'good');
          render();
        } else {
          const wasEnded = same && missionStarted && state.threatIndex >= sc.threats.length;
          loadScenario(idx, { start: true, logEvent: wasEnded ? 'Restarted scenario' : 'Started scenario' });
        }
        try { document.getElementById('btn-threat').focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      }

      // ---------- Reset current scenario (keeps signed-in session) ----------
      function reset() {
        if (!currentUser) return;
        const sc = currentScenario();
        const wasStarted = missionStarted;
        resetScenarioState();
        missionStarted = wasStarted;
        logScenarioRules();
        addAccessLog('Reset scenario', sc.name);
        render();
        replayIntro();
        if (missionStarted) {
          sfx.turn();
          showTurnOverlay('Scenario Ready', sc.name, 'Board reset. Deploy wisely. Every move has consequences.');
          showToast('Scenario reset — ' + sc.name + '.');
        }
      }

      // ---------- Animated particle network behind the access gate ----------
      const GATE_PALETTE = ['#60a5fa', '#f59e0b', '#34d399', '#a78bfa', '#38bdf8'];
      let gateCanvasEl = null, gateCtx = null, gateParticles = [], gateRaf = null, gateW = 0, gateH = 0, gateDpr = 1;

      function seedGateParticles() {
        const count = Math.max(26, Math.min(64, Math.round((gateW * gateH) / 24000)));
        gateParticles = [];
        for (let i = 0; i < count; i++) {
          gateParticles.push({
            x: Math.random() * gateW,
            y: Math.random() * gateH,
            vx: (Math.random() - 0.5) * 0.42,
            vy: (Math.random() - 0.5) * 0.42,
            r: 1.1 + Math.random() * 1.9,
            color: GATE_PALETTE[i % GATE_PALETTE.length],
            phase: Math.random() * Math.PI * 2
          });
        }
      }

      function resizeGateCanvas() {
        if (!gateCanvasEl) {
          gateCanvasEl = document.getElementById('gate-canvas');
          gateCtx = gateCanvasEl ? gateCanvasEl.getContext('2d') : null;
        }
        if (!gateCanvasEl || !gateCtx) return;
        const rect = gateCanvasEl.getBoundingClientRect();
        const w = Math.max(1, Math.round(rect.width));
        const h = Math.max(1, Math.round(rect.height));
        if (w === gateW && h === gateH && gateParticles.length) return;
        gateW = w; gateH = h;
        gateDpr = Math.min(2, window.devicePixelRatio || 1);
        gateCanvasEl.width = Math.round(w * gateDpr);
        gateCanvasEl.height = Math.round(h * gateDpr);
        gateCtx.setTransform(gateDpr, 0, 0, gateDpr, 0, 0);
        seedGateParticles();
      }

      function drawGateFrame(ts) {
        if (!gateCtx || !gateW) return;
        const t = ts || 0;
        gateCtx.clearRect(0, 0, gateW, gateH);
        const ps = gateParticles;
        if (!reduceMotion) {
          for (let i = 0; i < ps.length; i++) {
            const p = ps[i];
            p.x += p.vx; p.y += p.vy;
            if (p.x < -12) p.x = gateW + 12; else if (p.x > gateW + 12) p.x = -12;
            if (p.y < -12) p.y = gateH + 12; else if (p.y > gateH + 12) p.y = -12;
          }
        }
        const maxD = Math.min(175, Math.max(110, gateW * 0.11));
        const maxD2 = maxD * maxD;
        gateCtx.lineWidth = 1;
        for (let i = 0; i < ps.length; i++) {
          const a = ps[i];
          for (let j = i + 1; j < ps.length; j++) {
            const b = ps[j];
            const dx = a.x - b.x, dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < maxD2) {
              const alpha = (1 - Math.sqrt(d2) / maxD) * 0.3;
              gateCtx.strokeStyle = 'rgba(125,175,240,' + alpha.toFixed(3) + ')';
              gateCtx.beginPath();
              gateCtx.moveTo(a.x, a.y);
              gateCtx.lineTo(b.x, b.y);
              gateCtx.stroke();
            }
          }
        }
        for (let i = 0; i < ps.length; i++) {
          const p = ps[i];
          const pulse = reduceMotion ? 0 : Math.sin(t / 900 + p.phase);
          gateCtx.globalAlpha = 0.14 + (pulse + 1) * 0.05;
          gateCtx.fillStyle = p.color;
          gateCtx.beginPath();
          gateCtx.arc(p.x, p.y, p.r * (3.4 + pulse * 0.7), 0, Math.PI * 2);
          gateCtx.fill();
          gateCtx.globalAlpha = 0.95;
          gateCtx.beginPath();
          gateCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          gateCtx.fill();
        }
        gateCtx.globalAlpha = 1;
      }

      function gateCanvasLoop(ts) {
        gateRaf = null;
        if (reduceMotion || !isGateOpen() || document.hidden) return;
        drawGateFrame(ts);
        gateRaf = requestAnimationFrame(gateCanvasLoop);
      }

      function setGateCanvasRunning(on) {
        if (!on) {
          if (gateRaf !== null) { cancelAnimationFrame(gateRaf); gateRaf = null; }
          return;
        }
        resizeGateCanvas();
        if (reduceMotion) { drawGateFrame(0); return; }
        if (gateRaf === null) gateRaf = requestAnimationFrame(gateCanvasLoop);
      }

      function showGate() {
        const gate = document.getElementById('gate-overlay');
        gate.classList.remove('hidden');
        const errEl = document.getElementById('gate-error');
        if (errEl) { errEl.textContent = ''; errEl.classList.remove('ok'); }
        const input = document.getElementById('gate-code-input');
        if (input) input.value = '';
        const msg = document.getElementById('gate-copy-msg');
        if (msg) msg.textContent = '';
        setGateCanvasRunning(true);
        setTimeout(() => { try { (input || document.getElementById('gate-code-input')).focus(); } catch (err) { /* ignore */ } }, 80);
      }

      function hideGate() {
        const gate = document.getElementById('gate-overlay');
        if (gate) gate.classList.add('hidden');
        setGateCanvasRunning(false);
      }

      // ---------- Event wiring ----------
      document.getElementById('gate-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        attemptLogin(document.getElementById('gate-code-input').value);
      });
      document.getElementById('gate-code-input').addEventListener('input', () => {
        const errEl = document.getElementById('gate-error');
        if (errEl && errEl.textContent) errEl.textContent = '';
      });
      document.getElementById('gate-chips').addEventListener('click', (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('.gate-chip') : null;
        if (!btn) return;
        const code = btn.dataset.code || '';
        document.getElementById('gate-code-input').value = code;
        attemptLogin(code, { chip: true });
      });
      document.getElementById('btn-gate-generate').addEventListener('click', generateGuestCode);

      document.getElementById('btn-signout').addEventListener('click', signOut);
      document.getElementById('btn-accesslog').addEventListener('click', openLogModal);
      document.getElementById('btn-log-close').addEventListener('click', () => closeLogModal(true));
      document.getElementById('log-overlay').addEventListener('click', (ev) => {
        if (ev.target && ev.target.id === 'log-overlay') closeLogModal(true);
      });
      document.getElementById('btn-scenarios').addEventListener('click', openBrief);
      document.getElementById('btn-threat').addEventListener('click', nextThreat);
      document.getElementById('btn-scout').addEventListener('click', scoutScan);
      document.getElementById('btn-reset').addEventListener('click', reset);
      document.getElementById('btn-unassign').addEventListener('click', unassignSelected);
      document.getElementById('btn-sound').addEventListener('click', toggleSound);

      document.getElementById('scenario-list').addEventListener('click', (ev) => {
        const card = ev.target && ev.target.closest ? ev.target.closest('.scenario-card') : null;
        if (!card) return;
        selectModalScenario(Number(card.dataset.scenarioIndex));
      });
      document.getElementById('scenario-preview').addEventListener('click', (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('#btn-start') : null;
        if (btn) startFromModal();
      });
      document.getElementById('brief-overlay').addEventListener('click', (ev) => {
        if (ev.target && ev.target.id === 'brief-overlay' && missionStarted) {
          closeBriefModal(true);
          showToast('Resumed ' + currentScenario().name + '.', 'good');
        }
      });

      // ---------- Keyboard shortcuts ----------
      document.addEventListener('keydown', (ev) => {
        const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : '';
        const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
        if (typing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (isGateOpen()) return;
        if (document.getElementById('intro-overlay') && !document.getElementById('intro-overlay').hidden) return;

        const briefOpen = !document.getElementById('brief-overlay').classList.contains('hidden');
        const logOpen = !document.getElementById('log-overlay').classList.contains('hidden');

        if (logOpen) {
          if (ev.key === 'Escape') { ev.preventDefault(); closeLogModal(true); }
          return;
        }
        if (ev.key === 'Escape') {
          if (briefOpen) {
            if (missionStarted) {
              closeBriefModal(true);
              showToast('Resumed ' + currentScenario().name + '.', 'good');
            }
            return;
          }
          if (state.selectedUnitId || state.selectedZoneId) {
            state.selectedUnitId = null;
            state.selectedZoneId = null;
            render();
          }
          return;
        }
        if (briefOpen) return;

        const k = ev.key.toLowerCase();
        if (k === 'm') { toggleSound(); return; }
        if (k === 'h' || ev.key === '?') { openBrief(); return; }
        if (k === 'i' && window.synapseIntro) { window.synapseIntro.open(); return; }
        if (!missionStarted) return;

        const unitIdx = (k >= '1' && k <= '9') ? Number(k) - 1 : (k === '0' ? 9 : -1);
        if (unitIdx >= 0) {
          const unit = state.units[unitIdx];
          if (!unit) return;
          state.selectedUnitId = state.selectedUnitId === unit.id ? null : unit.id;
          if (state.selectedUnitId) { ensureAudio(); sfx.select(); }
          render();
          const row = document.querySelector('[data-uid-row="' + unit.id + '"]');
          if (row) { try { row.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
        } else if (k === 's') {
          ensureAudio();
          scoutScan();
        } else if (k === 't') {
          ensureAudio();
          nextThreat();
        }
      });

      window.addEventListener('resize', () => {
        if (!isGateOpen()) return;
        resizeGateCanvas();
        if (reduceMotion) drawGateFrame(0);
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) setGateCanvasRunning(false);
        else if (isGateOpen()) setGateCanvasRunning(true);
      });

      // ---------- Init: restore session (if any) or lock with access gate ----------
      let restoredUser = null;
      const savedSession = safeStorageGet(STORAGE_KEYS.session, null);
      if (savedSession && savedSession.code) {
        restoredUser = validateCode(savedSession.code);
        if (restoredUser) {
          const savedIdx = Number(savedSession.scenarioIndex);
          if (Number.isInteger(savedIdx) && savedIdx >= 0 && savedIdx < SCENARIOS.length) SCENARIO_INDEX = savedIdx;
        } else {
          safeStorageRemove(STORAGE_KEYS.session);
        }
      }

      state = cloneInitial();
      logScenarioRules();
      render();

      if (restoredUser) {
        currentUser = restoredUser;
        updateUserUI();
        addAccessLog('Session restored', 'role: ' + restoredUser.role + ' · scenario: ' + currentScenario().name);
        hideGate();
        openBrief();
      } else {
        currentUser = null;
        updateUserUI();
        setGateCanvasRunning(true);
        setTimeout(() => { try { document.getElementById('gate-code-input').focus(); } catch (err) { /* ignore */ } }, 80);
      }
    })();
  

/* ===== second script block (intro video) ===== */

(function () {
  var SLIDES = [
    { title: 'Access code check-in', dur: 4000 },
    { title: 'Four disaster scenarios', dur: 4000 },
    { title: 'How to play', dur: 4000 },
    { title: 'Role matching & scoring', dur: 4000 },
    { title: 'Audit & best scores', dur: 4000 }
  ];
  var cur = 0;
  var slideTime = 0;
  var playing = false;
  var total = SLIDES.reduce(function (a, s) { return a + s.dur; }, 0);
  var overlay = document.getElementById('intro-overlay');
  var slides = document.querySelectorAll('.iv-slide');
  var progressFill = document.getElementById('iv-progress-fill');
  var playBtn = document.getElementById('iv-playpause');

  function showSlide(i) {
    if (i < 0 || i >= slides.length) return;
    cur = i;
    slideTime = 0;
    for (var k = 0; k < slides.length; k++) {
      var el = slides[k];
      if (el) el.classList.toggle('active', k === cur);
    }
    if (progressFill) progressFill.style.width = (cur * SLIDES[cur].dur / total * 100) + '%';
  }

  function fmtTime(ms) {
    var s = Math.floor(ms / 1000);
    return s + 's';
  }

  function tick() {
    if (!playing) return;
    slideTime += 200;
    if (slideTime >= SLIDES[cur].dur) {
      cur = (cur + 1) % SLIDES.length;
      slideTime = 0;
      showSlide(cur);
      return;
    }
    if (progressFill) progressFill.style.width = (slideTime / SLIDES[cur].dur * 100) + '%';
  }

  function next() {
    if (cur < slides.length - 1) { cur++; slideTime = 0; showSlide(cur); }
  }
  function prev() {
    if (cur > 0) { cur--; slideTime = 0; showSlide(cur); }
  }

  function togglePlay() {
    if (cur >= slides.length - 1 && !playing) { cur = 0; slideTime = 0; showSlide(0); }
    playing = !playing;
    if (playBtn) playBtn.textContent = playing ? 'Pause' : 'Play';
    if (playing) { if (timer) clearInterval(timer); timer = setInterval(tick, 200); }
    else if (timer) { clearInterval(timer); timer = null; }
  }

  var timer = null;

  function buildChapters() {
    var box = document.getElementById('iv-chapters');
    if (!box) return;
    box.innerHTML = '';
    for (var i = 0; i < SLIDES.length; i++) {
      var b = document.createElement('button');
      b.className = 'iv-chapter-btn' + (i === cur ? ' active' : '');
      b.innerHTML = '<span>' + (i + 1) + '. ' + SLIDES[i].title + '</span><span style="font-size:11px;color:#8ea4bf;display:block;">' + fmtTime(SLIDES[i].dur) + '</span>';
      (function (idx) {
        b.addEventListener('click', function () { showSlide(idx); });
      })(i);
      box.appendChild(b);
    }
  }

  function openIntro() {
    overlay.hidden = false;
    showSlide(cur);
  }
  function closeIntro() {
    overlay.hidden = true;
  }

  var overlayEl = document.getElementById('intro-overlay');
  var progressEl = document.getElementById('iv-progress');
  if (overlayEl) {
    overlayEl.addEventListener('click', function (ev) {
      if (ev.target === overlayEl) closeIntro();
    });
  }
  var closeBtn = document.getElementById('iv-close');
  if (closeBtn) closeBtn.addEventListener('click', closeIntro);
  var prevBtn = document.getElementById('iv-prev');
  if (prevBtn) prevBtn.addEventListener('click', prev);
  var nextBtn = document.getElementById('iv-next');
  if (nextBtn) nextBtn.addEventListener('click', next);
  var restartBtn = document.getElementById('iv-restart');
  if (restartBtn) restartBtn.addEventListener('click', function () { cur = 0; slideTime = 0; showSlide(0); });
  if (playBtn) playBtn.addEventListener('click', togglePlay);
  if (progressEl) {
    progressEl.addEventListener('click', function (ev) {
      var r = progressEl.getBoundingClientRect();
      var f = (ev.clientX - r.left) / r.width;
      var acc = 0;
      for (var i = 0; i < SLIDES.length; i++) {
        acc += SLIDES[i].dur;
        if (f * total < acc) {
          cur = i;
          slideTime = f * total - (acc - SLIDES[i].dur);
          showSlide(cur);
          return;
        }
      }
    });
  }
  buildChapters();
  window.synapseIntro = { open: openIntro, close: closeIntro, next: next, prev: prev, togglePlay: togglePlay };
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && overlayEl && !overlayEl.hidden) {
      closeIntro();
    }
  });
  var btnIntro = document.getElementById('btn-intro');
  if (btnIntro) btnIntro.addEventListener('click', openIntro);
  var btnGateIntro = document.getElementById('btn-gate-intro');
  if (btnGateIntro) btnGateIntro.addEventListener('click', openIntro);
})();
