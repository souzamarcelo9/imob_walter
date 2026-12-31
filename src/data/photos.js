// Fotos do Unsplash (licença gratuita, uso comercial permitido): https://unsplash.com/license
// [id da foto, autor]
const P = {
  casa: [
    ['1600596542815-ffad4c1539a9', 'Frames For Your Heart'], ['1580587771525-78b9dba3b914', 'Ярослав Алексеенко'], ['1512917774080-9991f1c4c750', 'Frames For Your Heart'],
    ['1613490493576-7fde63acd811', 'Avi Werde'], ['1613977257363-707ba9348227', 'John Fornander'], ['1628012209120-d9db7abf7eab', 'Felix'],
    ['1706808849780-7a04fbac83ef', 'Salman Saqib'], ['1598228723793-52759bba239c', 'Johnson'], ['1777115470242-9b21d2c67729', 'Willian Reis'],
    ['1758448756207-54505680d130', 'Aalo Lens'], ['1783125127199-860da9744dcc', 'Salvo Media LLC'], ['1721815693498-cc28507c0ba2', 'Naksha Banwao'],
    ['1570129477492-45c003edd2be', 'Todd Kent'], ['1568605114967-8130f3a36994', 'Vu Anh'], ['1593714604578-d9e41b00c6c6', 'Mikail McVerry'],
    ['1591474200742-8e512e6f98f8', 'Naomi Ellsworth'],
  ],
  predio: [
    ['1545324418-cc1a3fa10c00', 'Marlene Céline Nordvik'], ['1760235674447-fe0cc115b697', 'Dmytro Yarish'], ['1775733924031-521cd86c69cc', 'Aalo Lens'],
    ['1624204386084-dd8c05e32226', 'Tobias Wilden'], ['1762172453959-38ab954a7aa4', 'Vitali Holstinin'], ['1612637968894-660373e23b03', 'Isaac Quesada'],
    ['1784853879843-f3c5aacf2569', 'SM Rodriguez'], ['1515263487990-61b07816b324', 'Luke van Zyl'], ['1479839672679-a46483c0e7c8', 'Joel Filipe'],
    ['1460317442991-0ec209397118', 'Brandon Griggs'], ['1580041065738-e72023775cdc', 'allPhoto Bangkok'],
  ],
  sala: [
    ['1522708323590-d24dbb6b0267', 'Deborah Cortelazzi'], ['1502672260266-1c1ef2d93688', 'Patrick Perkins'], ['1583847268964-b28dc8f51f92', 'Minh Pham'],
    ['1560448204-e02f11c3d0e2', 'Francesca Tosolini'], ['1586023492125-27b2c045efd7', 'Kam Idris'], ['1564078516393-cf04bd966897', 'Roberto Nickson'],
    ['1628592102751-ba83b0314276', 'Huy Nguyen'], ['1631679706909-1844bbd07221', 'Spacejoy'], ['1618220179428-22790b461013', 'Spacejoy'],
    ['1616047006789-b7af5afb8c20', 'Spacejoy'], ['1618221195710-dd6b41faaea6', 'Spacejoy'], ['1605774337664-7a846e9cdf17', 'Katja Rooke'],
    ['1773578978637-c9771e7a9913', 'Clay Banks'], ['1759691555393-60cd5355d840', 'Raphael (Ajani Kamali Akio)'], ['1774199679021-db3b421867c3', 'Clay Banks'],
    ['1772797583328-f83bc3f94f80', 'Puscas Adryan'], ['1598928506311-c55ded91a20c', 'Lotus Design N Print'], ['1784790601988-7915393bc5a1', 'Maverick Frame'],
    ['1613575831056-0acd5da8f085', 'Med Badr Chemmaoui'], ['1758565811176-ccd94357a844', 'Caroline Badran'],
  ],
  cozinha: [
    ['1484154218962-a197022b5858', 'Naomi Hébert'], ['1600489000022-c2086d79f9d4', 'Collov Home Design'], ['1758240689297-d8613ca753f3', 'Clay Banks'],
    ['1556911220-bff31c812dba', 'Jason Briscoe'], ['1768486143865-342d8cc12c90', 'Clay Banks'], ['1617228069096-4638a7ffc906', 'Cat Han'],
    ['1759239572496-4ec13e7643d6', 'Clay Banks'], ['1773579223066-4b54a17ec8cc', 'Clay Banks'], ['1565538810643-b5bdb714032a', 'Christian Mackie'],
    ['1773579305267-8d75e0af5be4', 'Clay Banks'], ['1622372738946-62e02505feb3', 'Kam Idris'], ['1588854337221-4cf9fa96059c', 'Lotus Design N Print'],
    ['1507089947368-19c1da9775ae', 'Aaron Huber'], ['1758565810954-7c97ad680715', 'Caroline Badran'],
  ],
  quarto: [
    ['1615874959474-d609969a20ed', 'Spacejoy'], ['1757417983938-2c2a931d41aa', 'Clay Banks'], ['1616594039964-ae9021a400a0', 'Spacejoy'],
    ['1758060215425-303300b1c7e2', 'Clay Banks'], ['1560185893-a55cbc8c57e8', 'Francesca Tosolini'], ['1781572725438-ac8c41476752', 'João Emanuel'],
    ['1522771739844-6a9f6d5f14af', 'Christopher Jolly'], ['1784318519037-7ee0b1668e95', 'Clay Banks'], ['1616486029423-aaa4789e8c9a', 'Spacejoy'],
    ['1766245456897-5c86726d084d', 'Aleksandra Dementeva'], ['1505693416388-ac5ce068fe85', 'Quilia'], ['1595526114035-0d45ed16cfbf', 'Lotus Design N Print'],
    ['1512918728675-ed5a9ecdebfd', 'Frames For Your Heart'],
  ],
  banheiro: [
    ['1584622650111-993a426fbf0a', 'Lotus Design N Print'], ['1771681278369-e2a5480b8c29', 'Clay Banks'], ['1631889993959-41b4e9c6e3c5', 'Backbone'],
    ['1771681278446-6f8eb0c7323f', 'Clay Banks'], ['1661107259637-4e1c55462428', 'Serjan Midili'], ['1620626011761-996317b8d101', 'Steven Ungermann'],
    ['1770941550709-a555ac4a69b3', 'Clay Banks'], ['1629079447777-1e605162dc8d', 'Steven Ungermann'], ['1733426107854-ee00a25d72a7', 'Murad Kerimli'],
    ['1552321554-5fefe8c9ef14', 'Phil Hearing'], ['1643949719317-4342d8d4031e', 'Bilal Mansuri'],
  ],
  varanda: [
    ['1616593969747-4797dc75033e', 'Spacejoy'], ['1774685110793-e427dfa87467', 'Hardik Panchal'], ['1560448205-d82bf18b9bcf', 'Francesca Tosolini'],
    ['1776363116182-51694a04a1d5', 'Aalo Lens'], ['1758194403577-a9e4dbfbade1', 'Aalo Lens'], ['1621045081424-97aa08903f76', 'Nguyen Dang Hoang Nhu'],
    ['1613013441633-785518cf90b3', 'Lissete Laverde'],
  ],
  escritorio: [
    ['1497366811353-6870744d04b2', 'Nastuh Abootalebi'], ['1758448500688-3ababa93fd67', 'Aalo Lens'], ['1497215728101-856f4ea42174', 'Alesia Kazantceva'],
    ['1768836180167-6d4a25c421b2', 'Insung Yoon'], ['1497366754035-f200968a6e72', 'Nastuh Abootalebi'], ['1765371514743-45bd8e6c0a28', 'Caroline Badran'],
    ['1774953037913-af0cf688491a', 'Aalo Lens'], ['1579487785973-74d2ca7abdd5', 'Jose Losada'], ['1604328698692-f76ea9498e76', 'Copernico'],
  ],
  terreno: [
    ['1651769005074-2ef5c6f74276', 'Thuy'], ['1599809563132-4b678fb6f611', 'Valentin Salja'], ['1586803555480-d98e84e39cf2', 'Ali Köse'],
    ['1624856472328-bfcf71c34741', 'Conservation Commons'], ['1745757392529-c04da3b8a116', 'Danil Zakhvatkin'], ['1661243514395-e7f708102267', 'Daniel Morton-Jones'],
    ['1761591672132-b4d3588992d1', 'Caroline Badran'], ['1761591672163-abaa765eb459', 'Caroline Badran'], ['1760971129480-ebe47b9821d5', 'Caroline Badran'],
  ],
};

export const photoUrl = (id) => `https://images.unsplash.com/photo-${id}`;
export const photos = Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.map(([id]) => photoUrl(id))]));
export const photoCredits = Object.fromEntries([...Object.values(P).flat(), ['1480074568708-e7b720bb3f09', 'Scott Webb']].map(([id, by]) => [photoUrl(id), by]));
