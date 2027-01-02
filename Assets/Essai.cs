using UnityEngine;

// Banc de transfert uniquement. La progression d vient de Parcours, en mètres.
public sealed class Essai : MonoBehaviour
{
    [System.Serializable] public struct Point { public float d, x, z; }
    [System.Serializable] public class Trace { public int version; public Point[] points; }
    [SerializeField] TextAsset parcours;
    Point[] points;
    Texture2D carte;
    Vector2 min, taille;
    float distance;
    bool lecture = true;
    const int Resolution = 1024;

    static Vector2 Plan(Point p) => new Vector2(p.x, -p.z);

    void Start()
    {
        var cameraPlan = gameObject.AddComponent<Camera>();
        cameraPlan.clearFlags = CameraClearFlags.SolidColor;
        cameraPlan.backgroundColor = new Color32(13, 25, 39, 255);
        var trace = JsonUtility.FromJson<Trace>(parcours.text);
        if (trace == null || trace.version != 1 || trace.points == null || trace.points.Length < 2)
            throw new System.IO.InvalidDataException("Tracé incompatible");
        points = trace.points;
        min = Plan(points[0]);
        Vector2 max = min;
        for (int i = 1; i < points.Length; i++)
        {
            if (!(points[i].d > points[i-1].d))
                throw new System.IO.InvalidDataException("Progression invalide");
            min = Vector2.Min(min, Plan(points[i]));
            max = Vector2.Max(max, Plan(points[i]));
        }
        min -= Vector2.one * 16;
        taille = max + Vector2.one * 16 - min;
        float facteur = (Resolution - 1) / Mathf.Max(taille.x, taille.y);
        int w = Mathf.CeilToInt(taille.x * facteur) + 1;
        int h = Mathf.CeilToInt(taille.y * facteur) + 1;
        var pixels = new Color32[w*h];
        for (int i = 1; i < points.Length; i++)
        {
            Vector2 a = (Plan(points[i-1])-min)*facteur, b = (Plan(points[i])-min)*facteur;
            int n = Mathf.Max(1, Mathf.CeilToInt(Vector2.Distance(a,b)));
            for (int j = 0; j <= n; j++)
            {
                Vector2 q = Vector2.Lerp(a,b,(float)j/n);
                int x = Mathf.Clamp(Mathf.RoundToInt(q.x), 2, w-3);
                int y = Mathf.Clamp(Mathf.RoundToInt(q.y), 2, h-3);
                for (int dx=-2; dx<=2; dx++)
                    for (int dy=-2; dy<=2; dy++)
                        pixels[(y+dy)*w+x+dx] = new Color32(87,222,204,255);
            }
        }
        carte = new Texture2D(w,h,TextureFormat.RGBA32,false);
        carte.SetPixels32(pixels);
        carte.Apply(false,true);
        Debug.Log($"Lasnier Kart | {points.Length} points importés");
    }

    void Update()
    {
        if (carte && lecture)
            distance = Mathf.Repeat(distance + 30f * Time.deltaTime, points[points.Length-1].d);
    }

    void OnGUI()
    {
        if (!carte) return;
        float scale = Mathf.Min(Screen.width/360f, Screen.height/320f);
        float w = Screen.width/scale, h = Screen.height/scale;
        GUI.matrix = Matrix4x4.Scale(new Vector3(scale,scale,1));
        GUI.Label(new Rect(16,10,w-32,26), "LASNIER KART   /   TEST DU TRACÉ");
        float total = points[points.Length-1].d;
        GUI.Label(new Rect(16,34,w-32,24), $"Montréal   ·   {points.Length} points   ·   {distance:0} / {total:0} m");
        float k = Mathf.Min((w-40)/taille.x,(h-162)/taille.y);
        Vector2 origine = new Vector2(w/2,(h-38)/2) - taille*k/2;
        GUI.DrawTexture(new Rect(origine, taille*k),carte);
        int i = 1;
        while (i < points.Length-1 && points[i].d < distance) i++;
        Point a = points[i-1], b = points[i];
        Vector2 pos = Vector2.Lerp(Plan(a),Plan(b),Mathf.InverseLerp(a.d,b.d,distance))-min;
        pos.y = taille.y-pos.y;
        GUI.color = new Color32(255,180,58,255);
        GUI.DrawTexture(new Rect(origine + pos*k - Vector2.one*6,Vector2.one*12),Texture2D.whiteTexture);
        GUI.color = Color.white;
        if (GUI.Button(new Rect(16,h-95,86,40),lecture?"Pause":"Reprendre")) lecture = !lecture;
        distance = GUI.HorizontalSlider(new Rect(116,h-81,w-136,28),distance,0,total);
        GUI.Label(new Rect(16,h-52,w-32,22),"© les contributeurs d’OpenStreetMap · ODbL");
        GUI.Label(new Rect(16,h-31,w-32,22),"Arbres : Ville de Montréal, données ouvertes (CC BY 4.0)");
    }

    void OnDestroy() { if (carte) Destroy(carte); }
}
