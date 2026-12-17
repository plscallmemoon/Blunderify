const fs = require('fs'),
  path = require('path');
exports.default = async (c) => {
  const R = await import('resedit');
  const f = path.join(c.appOutDir, 'Blunderify.exe');
  const exe = R.NtExecutable.from(fs.readFileSync(f), { ignoreCert: true }),
    res = R.NtExecutableResource.from(exe);
  const ico = R.Data.IconFile.from(fs.readFileSync(path.join(__dirname, '../build/icon.ico')));
  const g = R.Resource.IconGroupEntry.fromEntries(res.entries)[0];
  R.Resource.IconGroupEntry.replaceIconsForResource(
    res.entries,
    g.id,
    g.lang,
    ico.icons.map((i) => i.data)
  );
  const v = R.Resource.VersionInfo.fromEntries(res.entries)[0];
  v.setStringValues(
    { lang: 1033, codepage: 1200 },
    {
      ProductName: 'Blunderify',
      FileDescription: 'Blunderify',
      CompanyName: 'plscallmemoon',
      LegalCopyright: 'plscallmemoon',
      OriginalFilename: 'Blunderify.exe',
      InternalName: 'Blunderify'
    }
  );
  v.outputToResourceEntries(res.entries);
  res.outputResource(exe);
  fs.writeFileSync(f, Buffer.from(exe.generate()));
};
