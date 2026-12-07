using System;
using System.IO;
using System.Diagnostics;
using System.Reflection;
using System.Security.Cryptography;
using System.Windows.Forms;
class Launcher {
    [STAThread] static int Main(string[] args) {
        try {
            byte[] data;
            using (Stream input = Assembly.GetExecutingAssembly().GetManifestResourceStream("planner"))
            using (MemoryStream buffer = new MemoryStream()) {
                input.CopyTo(buffer); data = buffer.ToArray();
            }
            if (args.Length == 2 && args[0] == "--extract") { File.WriteAllBytes(args[1], data); return 0; }
            string name;
            using (SHA256 hash = SHA256.Create()) name = BitConverter.ToString(hash.ComputeHash(data)).Replace("-", "");
            string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "RecallLens");
            Directory.CreateDirectory(dir);
            string path = Path.Combine(dir, name + ".html");
            File.WriteAllBytes(path, data);
            Process.Start(new ProcessStartInfo(path) { UseShellExecute = true });
            return 0;
        } catch (Exception ex) { MessageBox.Show(ex.Message, "RecallLens"); return 1; }
    }
}
