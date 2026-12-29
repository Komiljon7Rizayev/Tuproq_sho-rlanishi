'use strict';
/* The "Method and accuracy" sheet.  Numbers come from d/<region>/meta.json. */
const HOW = (() => {
const tab = (h, r, c = '') => `<div class="wide"><table class="${c}"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.map(q => `<tr>${q.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const sw = (c, t, f) => `<i class="sw" style="background:${f.rgb(c)}"></i>${t}`;
const st = (M, f, w) => tab(w, [2, 1, 8, 7, 0, 3, 4, 5].map(i => [sw(M.rang.holat[i], f.W.holat[i], f), f.W.holatT[i]]), 'rule');
const soil = (M, f, w) => tab(w, [['0,3', 0], ['0,3–1,0', 1], ['1,0–2,0', 2], ['2,0–3,0', 3], ['3,0', 4]].map(([v, i]) => [sw(M.rang.shor[i], I18N.cap(f.W.shor[i]), f), (i === 0 ? '< ' : i === 4 ? '> ' : '') + (f.W.dec === '.' ? v.replace(/,/g, '.') : v)]));
const links = soil => `<ul class="refs"><li><a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-1, Sentinel-2</a></li><li><a href="https://registry.opendata.aws/sentinel-2-l2a-cogs/" target="_blank" rel="noopener">Sentinel-2 L2A, AWS Open Data</a></li>${soil ? '<li><a href="https://data.egov.uz/" target="_blank" rel="noopener">data.egov.uz</a></li>' : ''}<li><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></li></ul>`;
return {
uz: (M, f) => { const h = M.how, n = f.n0, q = M.shorB; return `
<h3>Xaritada nima bor</h3>
<p>${q ? 'Qoraqalpogʻistondagi' : 'Sirdaryo viloyatidagi'} ${n(M.n)} ta dala konturining har birida 2025-yil 1-dekabrdan 2026-yil 20-martgacha shoʻr yuvish suvi turganmi, turgan boʻlsa qachon. Ekin turi 2026-yilniki, yaʼni bu shu ekin ekilishidan oldingi yuvish.</p>
<p><b>Natija dalaga chiqib tekshirilmagan.</b> Alohida bitta dala boʻyicha qaror qabul qilishdan oldin joyida koʻrish kerak.</p>
<h3>Qanday aniqlangan</h3>
<ul><li><b>Faqat toza suratlar.</b> Kamida 75 foizi ochiq boʻlgan suratlar olingan: 1-dekabrdan 20-martgacha ${h.opt} kun. 20-martdan keyingi ${h.opt2} kun faqat dalaning suvdan keyingi holatini koʻrsatish uchun olingan: suv sanasi va “yuvilgan” belgisiga taʼsir qilmaydi. Keyin har bir dala alohida tekshirilgan: 95 foizi ochiq boʻlmasa yoki yaqinida bulut boʻlsa, shu kungi surat bu dala uchun ishlatilmagan.</li>
<li><b>Suv.</b> Suv yashil nurni qaytaradi, qisqa infraqizil nurni esa deyarli butunlay yutadi, quruq tuproqda buning aksi. Dalaning necha foizini suv qoplagani shunga qarab hisoblangan.</li>
<li><b>Suv turgan boʻlishi shart, namlik yetarli emas.</b> Suv ikki xil kunda koʻringan yoki bitta suratda juda aniq koʻringan dalagina yuvilgan deb olingan. Bir marta va kuchsiz koʻringan boʻlsa, “faqat nam yer” deb belgilangan.</li>
<li><b>Radar.</b> Sentinel-1 radari bulut orqali ham koʻradi. U optik suratda tasdiqlangan suvning birinchi sanasini aniqlashtirgan. Toza optik suratda suv koʻrinmagan, lekin radar kamida ikki kuni suvga xos belgi koʻrgan dala “faqat radar koʻrgan suv” deb alohida belgilangan va yuvilganga qoʻshilmagan.</li>${q ? '' : `
<li><b>Planet.</b> 3 metrlik Planet suratlari ham ishlatilgan: 13-yanvar, 19-fevral, 13-mart va 20-mart. Ularda qisqa infraqizil nur yoʻq, shuning uchun suv belgisi Sentinel-2 bilan oʻrgatilgan va topilgan dalalar koʻz bilan koʻrilgan. Shu yoʻl bilan ${h.pl[0]} ta dala “yuvilgan”, ${h.pl[1]} ta dala “qisman yuvilgan” deb qoʻshilgan. 10-martdan keyin toza Sentinel surati yoʻq dalalar 13- va 20-mart Planet suratlarida quruq boʻlsa, “yuvilmagan” deb olingan.</li>`}</ul>
${st(M, f, ['Holat', 'Qoida'])}
<h3>Suv necha kun turgan</h3>
<p>Toza suratlar orasida bir necha kun bor, shuning uchun aniq kun soni emas, oraliq berilgan. “Kamida” suv koʻringan suratlar orasidagi kunlar, “koʻpi bilan” suvdan oldingi va keyingi quruq suratlar orasidagi kunlar.</p>
<h3>Qanchalik aniq</h3>
<p>Natija 3 metrlik Planet suratlarida koʻz bilan solishtirilgan${q ? '' : ' (13-yanvar va 19-fevral, ikkala yoʻldosh ham shu kunlari suratga olgan)'}:</p>
${tab(['Tekshiruv', 'Natija'], [...(q ? [['Shu kuni suv bosgani aniq koʻrinib turgan dalalar', `${h.p1[1]} tadan ${h.p1[0]} tasi topilgan`], ['Shu kuni quruq dalalar', `${h.p2[1]} tadan ${h.p2[0]} tasi xato suvli deb olingan`]] : [['Suvli deb topilgan dalalar', `${h.s1[3]} tadan ${h.s1[0]} tasida suv bor (${h.s3[0]} tasida toʻliq, ${h.s3[1]} tasida qisman), ${h.s1[1]} tasi juda nam, ${h.s1[2]} tasi quruq`], ['Quruq deb topilgan dalalar', `${h.s2[1]} tadan ${h.s2[0] || 'birortasida ham'} ${h.s2[0] ? 'tasida suv bor' : 'suv yoʻq'}`]]), [q ? 'Suv bitta suratda juda aniq koʻringan dalalar' : 'Suv bitta suratda juda aniq koʻringan dalalar (Qoraqalpogʻistonda tekshirilgan)', `${h.p5[0]} foizida suv haqiqatan turgan`], ['Radarning bir oʻtishi (toza optik surat bilan solishtirilgan)', `suvga toʻlgan dalalarning ${h.rd[0]}–${h.rd[1]} foizini topgan, quruq dalalarning ${f.n1(h.rd[2])} foizidan kamida xato belgi bergan`]], 'wrap')}
<p>Bitta suratga tayangan qoida ehtiyotkor: u suv bosgan dalalarning yarmiga yaqinini (${h.p5[1]} foizini) tutadi. Demak, “faqat nam yer” deb belgilangan dalalarning bir qismida suv aslida toʻlib turgan boʻlishi mumkin.</p>
<h3>Shoʻrlanish indeksi nimani bildiradi</h3>
<p>Indeks koʻk va qizil nur qaytishidan hisoblanadi: √(koʻk × qizil). Har dala uchun faqat uning konturi ichidagi quruq va oʻsimliksiz piksellar olingan. Yashil ekin (NDVI 0,2 dan yuqori) dalaning koʻp qismini yopgan boʻlsa, indeks hisoblanmagan. “Suvdan oldin” qiymati bitta suratdan emas, 1-dekabrdan suv kelguncha boʻlgan hamma quruq toza kunlarning oʻrta qiymatidan olingan. “Suvdan keyin” qiymati suv ketgandan keyingi birinchi quruq suratdan, u 20-martdan keyin ham boʻlishi mumkin.</p>
<p>NDSI (normallashtirilgan shoʻrlanish ayirma indeksi) ham berilgan: (qizil − yaqin infraqizil) / (qizil + yaqin infraqizil). Bu NDVI ning teskari ishoralisi, yaʼni u asosan oʻsimlik bor-yoʻqligini koʻrsatadi. U ham tuz foizi emas.</p>
<p>Indeks yer yuzi qanchalik oqarganini koʻrsatadi, tuz foizini emas. Nam yer toʻq, quruq yer och koʻrinadi. Shuning uchun suvdan keyin indeks oshsa ham, kamaysa ham, bu tuz yuvilgan yoki yuvilmaganini isbotlamaydi.${q ? '' : ' 1-dekabr kuni yupqa tuman boʻlgani uchun bu kun indeksga olinmagan, suv belgisi esa ishonchli.'}${q ? ` Indeks tuproq namunalari bilan deyarli bogʻliq chiqmadi (eng kuchli bogʻliqlik ${f.n2(h.r)}, toʻliq bogʻliqlik 1 boʻlardi).` : ''}</p>
<h3>Suratlar</h3>
<p>Suratlar faqat dala konturi ichida koʻrsatilgan. Tanlangan kuni dala bulut ostida qolgan boʻlsa, unga eng yaqin toza kun surati qoʻyilgan va chegarasi oq rangda.</p>
${q ? `<h3>Tuproq shoʻrligi qayerdan olingan</h3>
<p>data.egov.uz saytidagi ${n(h.nam)} ta tuproq namunasidan har dala uchun hisoblangan taxminiy qiymat. Namunalar olingan sana koʻrsatilmagan. Baʼzi namunalarni yashirib qayta hisoblaganda daraja ${h.sinf} foiz dalada aynan, ${h.sinf1} foizida bir daraja farq bilan toʻgʻri chiqqan.</p>
${soil(M, f, ['Daraja', 'Quruq qoldiq, %'])}` : ''}
<h3>Cheklovlar</h3>
<ul><li>${h.gap.uz}</li><li>Ikki toza surat orasida quyilib, singib ketgan suv koʻrinmay qolishi mumkin.</li><li>Radar suv koʻrmagani dala yuvilmaganini isbotlamaydi.</li><li>20-martdan keyin kelgan suv hisobga kirmagan: bunday dala “yuvilmagan” boʻlib koʻrinadi.</li><li>1 gektardan kichik dalada bitta piksel ham natijaga katta taʼsir qiladi.</li><li>“Boshqa ekin” va sholi yerida suv boshqa maqsadda ham quyilishi mumkin.</li><li>Sayt tez ochilishi uchun kontur chizigʻi 2 metrgacha soddalashtirilgan, suratlar siqilgan. Koʻrsatilgan raqamlar esa asl suratlardan hisoblangan.</li></ul>
<h3>Manbalar</h3>${links(q)}`; },
en: (M, f) => { const h = M.how, n = f.n0, q = M.shorB; return `
<h3>What the map shows</h3>
<p>For each of ${n(M.n)} field outlines in ${q ? 'Karakalpakstan' : 'the Sirdaryo region'}: whether salt leaching water stood on it between 1 December 2025 and 20 March 2026, and when. Crops are those of 2026, so this is the leaching done before that crop was sown.</p>
<p><b>The result has not been checked in the field.</b> Visit the place before you decide anything about a single field.</p>
<h3>How it was found</h3>
<ul><li><b>Clear images only.</b> Images at least 75% clear were used: ${h.opt} days from 1 December to 20 March. The ${h.opt2} later days only show the field after the water: they do not change the water dates or the leached status. Then every field was checked on its own: if less than 95% of it was clear or a cloud was close, that day was not used for the field.</li>
<li><b>Water.</b> Water reflects green light and absorbs almost all short-wave infrared light, while dry soil does the opposite. This gives the share of the field covered by water.</li>
<li><b>Water must stand; damp soil is not enough.</b> A field counts as leached only if water was seen on two different days or very clearly on one. If the sign was seen once and was weak, the field is marked “damp soil only”.</li>
<li><b>Radar.</b> The Sentinel-1 radar sees through clouds. It refines the first date of water already confirmed on optical images. If clear optical images show no water but radar saw signs of it on at least two days, the field is marked “water seen only by radar” and is not counted as leached.</li>${q ? '' : `
<li><b>Planet.</b> Planet images with 3-metre pixels were used too: 13 January, 19 February, 13 March and 20 March. They have no short-wave infrared band, so the water sign was learned from Sentinel-2 and the fields found were checked by eye. This added ${h.pl[0]} fields as leached and ${h.pl[1]} as partly leached. Fields without a clear Sentinel image after 10 March count as not leached if Planet saw them dry on 13 and 20 March.</li>`}</ul>
${st(M, f, ['Status', 'Rule'])}
<h3>How long the water stood</h3>
<p>There are several days between clear images, so a range is given instead of an exact number. “At least” is the time between images that show water; “at most” is the time between the dry images before and after it.</p>
<h3>How accurate it is</h3>
<p>The result was compared by eye with 3-metre Planet images${q ? '' : ' (13 January and 19 February, when both satellites took images)'}:</p>
${tab(['Check', 'Result'], [...(q ? [['Fields clearly flooded on the same day', `${h.p1[0]} of ${h.p1[1]} were found`], ['Fields dry on the same day', `${h.p2[0]} of ${h.p2[1]} were wrongly taken as flooded`]] : [['Fields found to be under water', `of ${h.s1[3]}, ${h.s1[0]} had water (${h.s3[0]} fully, ${h.s3[1]} partly), ${h.s1[1]} were very wet, ${h.s1[2]} dry`], ['Fields found to be dry', `${h.s2[0] || 'none'} of ${h.s2[1]} had water`]]), [q ? 'Fields where water was very clear on one image' : 'Fields where water was very clear on one image (checked in Karakalpakstan)', `water really stood on ${h.p5[0]}% of them`], ['One radar pass (compared with clear optical images)', `found ${h.rd[0]}–${h.rd[1]}% of flooded fields and gave a false sign on less than ${f.n1(h.rd[2])}% of dry ones`]], 'wrap')}
<p>The rule for a single image is cautious: it catches about half (${h.p5[1]}%) of the flooded fields. So some fields marked “damp soil only” may in fact have been flooded.</p>
<h3>What the salinity index means</h3>
<p>The index is calculated from reflected blue and red light: √(blue × red). For each field only dry pixels without plants inside its outline are used. If a green crop (NDVI above 0.2) covers most of the field, the index is not calculated. The value before water is not from one image: it is the middle value of all dry clear days from 1 December until the water came. The value after water is from the first dry image once the water was gone, which can be later than 20 March.${q ? '' : ' Thin haze covered the region on 1 December, so that day is left out of the index; its water signs are reliable.'}</p>
<p>NDSI (normalized difference salinity index) is given too: (red − near infrared) / (red + near infrared). It is NDVI with the opposite sign, so it mainly shows whether plants are present. It is not a percentage of salt either.</p>
<p>The index shows how white the ground looks, not the percentage of salt. Wet soil looks dark and dry soil looks light. So neither a rise nor a fall after the water proves that salt was or was not washed out.${q ? ` The index had almost no relation to the soil samples (correlation at most ${f.n2(h.r)}, where 1 would be a perfect match).` : ''}</p>
<h3>Images</h3>
<p>Images are shown only inside field outlines. If a field was under cloud on the chosen day, the image of its nearest clear day is shown and its outline is white.</p>
${q ? `<h3>Where soil salinity comes from</h3>
<p>It is an estimate for each field, calculated from ${n(h.nam)} soil samples published on data.egov.uz. The sampling date is not given there. When some samples were hidden and calculated again, the class was exact for ${h.sinf}% of them and within one class for ${h.sinf1}%.</p>
${soil(M, f, ['Class', 'Dry residue, %'])}` : ''}
<h3>Limits</h3>
<ul><li>${h.gap.en}</li><li>Water that was given and soaked in between two clear images can be missed.</li><li>If radar saw no water, that does not prove the field was not leached.</li><li>Water that came after 20 March is not counted: such a field is shown as not leached.</li><li>On fields smaller than 1 hectare a single pixel changes the result noticeably.</li><li>On “other crops” and rice, water may be given for other reasons.</li><li>To open quickly, the site simplifies outlines by up to 2 metres and compresses the images. The numbers shown were calculated from the original images.</li></ul>
<h3>Sources</h3>${links(q)}`; },
ru: (M, f) => { const h = M.how, n = f.n0, q = M.shorB, p = I18N.NB + '%'; return `
<h3>Что показывает карта</h3>
<p>Для каждого из ${n(M.n)} контуров полей ${q ? 'Каракалпакстана' : 'Сырдарьинской области'}: стояла ли на нём с 1 декабря 2025 по 20 марта 2026 года вода для промывки солей и когда. Культуры указаны за 2026 год, то есть это промывка перед их посевом.</p>
<p><b>Результат на полях не проверен.</b> Прежде чем принимать решение по отдельному полю, нужно посмотреть его на месте.</p>
<h3>Как это определено</h3>
<ul><li><b>Только ясные снимки.</b> Взяты снимки, открытые не менее чем на 75${p}: ${h.opt} дн. с 1 декабря по 20 марта. Более поздние снимки (${h.opt2} дн.) показывают только состояние после воды: на даты воды и на отметку «промыто» они не влияют. Затем каждое поле проверено отдельно: если открыто меньше 95${p} поля или рядом облако, снимок этого дня для поля не использован.</li>
<li><b>Вода.</b> Вода отражает зелёный свет и почти полностью поглощает коротковолновый инфракрасный, а сухая почва наоборот. Так рассчитана доля поля, покрытая водой.</li>
<li><b>Вода должна стоять, влажности недостаточно.</b> Поле считается промытым, только если вода видна в два разных дня или очень ясно на одном снимке. Если признак слабый и виден один раз, поле отмечено как «только влажная почва».</li>
<li><b>Радар.</b> Радар Sentinel-1 видит сквозь облака. Он уточняет первую дату воды, уже подтверждённой на оптических снимках. Если на ясных оптических снимках воды нет, а радар видел её признаки не менее чем в два дня, поле отмечено как «вода видна только радару» и промытым не считается.</li>${q ? '' : `
<li><b>Planet.</b> Использованы и снимки Planet с точностью 3 метра: 13 января, 19 февраля, 13 и 20 марта. В них нет коротковолнового инфракрасного канала, поэтому признак воды обучен по Sentinel-2, а найденные поля просмотрены глазами. Так добавлено полей: промытых ${h.pl[0]}, частично промытых ${h.pl[1]}. Поля без ясного снимка Sentinel после 10 марта считаются непромытыми, если на снимках Planet 13 и 20 марта они сухие.</li>`}</ul>
${st(M, f, ['Состояние', 'Правило'])}
<h3>Сколько дней стояла вода</h3>
<p>Между ясными снимками проходит несколько дней, поэтому указан диапазон, а не точное число. «Не менее» это время между снимками, где вода видна, «не более» это время между сухими снимками до и после неё.</p>
<h3>Насколько это точно</h3>
<p>Результат сверили на глаз со снимками Planet с точностью 3 метра${q ? '' : ' (13 января и 19 февраля, когда снимали оба спутника)'}:</p>
${tab(['Проверка', 'Результат'], [...(q ? [['Поля, явно залитые в тот же день', `найдено ${h.p1[0]} из ${h.p1[1]}`], ['Поля, сухие в тот же день', `ошибочно приняты за залитые ${h.p2[0]} из ${h.p2[1]}`]] : [['Поля, где найдена вода', `из ${h.s1[3]}: вода есть на ${h.s1[0]} (полностью на ${h.s3[0]}, частично на ${h.s3[1]}), очень влажные ${h.s1[1]}, сухие ${h.s1[2]}`], ['Поля, отмеченные как сухие', h.s2[0] ? `вода есть на ${h.s2[0]} из ${h.s2[1]}` : `воды нет ни на одном из ${h.s2[1]}`]]), [q ? 'Поля, где вода очень ясно видна на одном снимке' : 'Поля, где вода очень ясно видна на одном снимке (проверено в Каракалпакстане)', `вода действительно стояла на ${h.p5[0]}${p} из них`], ['Один пролёт радара (в сравнении с ясными оптическими снимками)', `найдено ${h.rd[0]}–${h.rd[1]}${p} залитых полей, ложный признак менее чем на ${f.n1(h.rd[2])}${p} сухих`]], 'wrap')}
<p>Правило для одного снимка осторожное: оно находит около половины (${h.p5[1]}${p}) залитых полей. Поэтому часть полей с отметкой «только влажная почва» на деле могла быть залита.</p>
<h3>Что означает индекс засоления</h3>
<p>Индекс считается по отражению синего и красного света: √(синий × красный). Для каждого поля взяты только сухие пиксели без растений внутри его контура. Если большую часть поля закрывает зелёный посев (NDVI выше 0,2), индекс не рассчитан. Значение до воды взято не с одного снимка: это медиана всех сухих ясных дней с 1 декабря до прихода воды. Значение после воды взято с первого сухого снимка, он может быть и позже 20 марта.${q ? '' : ' 1 декабря область закрывала тонкая дымка, поэтому для индекса этот день не взят; признаки воды за этот день надёжны.'}</p>
<p>Дан и NDSI (нормализованный разностный индекс засоления): (красный − ближний инфракрасный) / (красный + ближний инфракрасный). Это NDVI с обратным знаком, то есть он в основном показывает, есть ли растения. Это тоже не процент соли.</p>
<p>Индекс показывает, насколько белой выглядит поверхность, а не процент соли. Влажная почва темнее, сухая светлее. Поэтому ни рост, ни снижение индекса после воды не доказывают, что соль вымыта или осталась.${q ? ` С почвенными пробами индекс почти не связан (корреляция не выше ${f.n2(h.r)}, полная связь была бы 1).` : ''}</p>
<h3>Снимки</h3>
<p>Снимки показаны только внутри контуров полей. Если в выбранный день поле было под облаком, показан снимок ближайшего ясного дня, а граница поля белая.</p>
${q ? `<h3>Откуда взята засоленность почвы</h3>
<p>Это оценка для каждого поля по ${n(h.nam)} почвенным пробам с сайта data.egov.uz. Дата отбора проб там не указана. Когда часть проб скрыли и рассчитали заново, класс совпал точно в ${h.sinf}${p} случаев и с разницей не больше одного класса в ${h.sinf1}${p}.</p>
${soil(M, f, ['Класс', 'Сухой остаток, %'])}` : ''}
<h3>Ограничения</h3>
<ul><li>${h.gap.ru}</li><li>Воду, которую дали и которая впиталась между двумя ясными снимками, можно пропустить.</li><li>Если радар не увидел воду, это не доказывает, что поле не промыто.</li><li>Вода, пришедшая после 20 марта, не учтена: такое поле показано как непромытое.</li><li>На полях меньше 1 гектара даже один пиксель заметно меняет результат.</li><li>На «прочих культурах» и рисе воду могли давать и для других целей.</li><li>Чтобы сайт открывался быстро, контуры упрощены до 2 метров, а снимки сжаты. Показанные числа рассчитаны по исходным снимкам.</li></ul>
<h3>Источники</h3>${links(q)}`; }
};
})();
